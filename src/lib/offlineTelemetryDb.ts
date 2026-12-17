import { TouchLatencyRecord } from '../components/audio/PentatonicSession.tsx';

export interface QueuedTelemetryBatch {
  id: string;
  sessionId: string;
  patientId: string;
  targetBpm: number;
  events: TouchLatencyRecord[];
  queuedAt: number;
  attempts: number;
}

export interface OfflineTelemetryStore {
  put(batch: QueuedTelemetryBatch): Promise<void>;
  getAll(): Promise<QueuedTelemetryBatch[]>;
  delete(id: string): Promise<void>;
  clear(): Promise<void>;
}

export interface FlushTelemetryResult {
  syncedBatches: number;
  syncedEvents: number;
  remainingBatches: number;
  failedBatches: number;
}

const DB_NAME = 'sonikra_offline_telemetry_v1';
const DB_VERSION = 1;
const STORE_NAME = 'pending_telemetry_batches';
const MAX_QUEUED_BATCHES = 500;

export function createInMemoryTelemetryStore(): OfflineTelemetryStore {
  const map = new Map<string, QueuedTelemetryBatch>();
  return {
    async put(batch) {
      map.set(batch.id, { ...batch, events: [...batch.events] });
    },
    async getAll() {
      return Array.from(map.values()).sort((a, b) => a.queuedAt - b.queuedAt);
    },
    async delete(id) {
      map.delete(id);
    },
    async clear() {
      map.clear();
    },
  };
}

let dbPromise: Promise<IDBDatabase> | null = null;
const fallbackMemoryStore = createInMemoryTelemetryStore();

function openTelemetryDatabase(): Promise<IDBDatabase> {
  if (dbPromise) return dbPromise;

  dbPromise = new Promise<IDBDatabase>((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB indisponível neste ambiente.'));
      return;
    }

    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => {
      dbPromise = null;
      reject(request.error || new Error('Falha ao abrir IndexedDB de telemetria.'));
    };
  });

  return dbPromise;
}

export function createIndexedDbTelemetryStore(): OfflineTelemetryStore {
  if (typeof indexedDB === 'undefined') {
    return fallbackMemoryStore;
  }

  return {
    async put(batch) {
      try {
        const db = await openTelemetryDatabase();
        await new Promise<void>((resolve, reject) => {
          const tx = db.transaction(STORE_NAME, 'readwrite');
          tx.objectStore(STORE_NAME).put(batch);
          tx.oncomplete = () => resolve();
          tx.onerror = () => reject(tx.error);
        });
      } catch {
        await fallbackMemoryStore.put(batch);
      }
    },

    async getAll() {
      try {
        const db = await openTelemetryDatabase();
        return await new Promise<QueuedTelemetryBatch[]>((resolve, reject) => {
          const tx = db.transaction(STORE_NAME, 'readonly');
          const req = tx.objectStore(STORE_NAME).getAll();
          req.onsuccess = () => {
            const rows = (req.result || []) as QueuedTelemetryBatch[];
            resolve(rows.sort((a, b) => a.queuedAt - b.queuedAt));
          };
          req.onerror = () => reject(req.error);
        });
      } catch {
        return fallbackMemoryStore.getAll();
      }
    },

    async delete(id) {
      try {
        const db = await openTelemetryDatabase();
        await new Promise<void>((resolve, reject) => {
          const tx = db.transaction(STORE_NAME, 'readwrite');
          tx.objectStore(STORE_NAME).delete(id);
          tx.oncomplete = () => resolve();
          tx.onerror = () => reject(tx.error);
        });
      } catch {
        await fallbackMemoryStore.delete(id);
      }
    },

    async clear() {
      try {
        const db = await openTelemetryDatabase();
        await new Promise<void>((resolve, reject) => {
          const tx = db.transaction(STORE_NAME, 'readwrite');
          tx.objectStore(STORE_NAME).clear();
          tx.oncomplete = () => resolve();
          tx.onerror = () => reject(tx.error);
        });
      } catch {
        await fallbackMemoryStore.clear();
      }
    },
  };
}

const defaultStore = createIndexedDbTelemetryStore();

export async function enqueueTelemetryBatch(
  payload: Omit<QueuedTelemetryBatch, 'id' | 'queuedAt' | 'attempts'> & { id?: string },
  store: OfflineTelemetryStore = defaultStore
): Promise<QueuedTelemetryBatch> {
  const existing = await store.getAll();
  if (existing.length >= MAX_QUEUED_BATCHES) {
    const oldest = existing[0];
    if (oldest) {
      await store.delete(oldest.id);
    }
  }

  const batch: QueuedTelemetryBatch = {
    id: payload.id || `tel-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    sessionId: payload.sessionId,
    patientId: payload.patientId,
    targetBpm: payload.targetBpm,
    events: payload.events,
    queuedAt: Date.now(),
    attempts: 0,
  };

  await store.put(batch);
  return batch;
}

export async function listPendingTelemetryBatches(
  store: OfflineTelemetryStore = defaultStore
): Promise<QueuedTelemetryBatch[]> {
  return store.getAll();
}

export async function getPendingTelemetryEventCount(
  store: OfflineTelemetryStore = defaultStore
): Promise<number> {
  const batches = await store.getAll();
  return batches.reduce((acc, item) => acc + item.events.length, 0);
}

/**
 * Limpa a fila local de telemetria em IndexedDB (usado no logout para dispositivos compartilhados — L-04).
 */
export async function clearOfflineTelemetryQueue(
  store: OfflineTelemetryStore = defaultStore
): Promise<void> {
  await store.clear();
}

export async function flushPendingTelemetry(options?: {
  store?: OfflineTelemetryStore;
  getHeaders?: () => Record<string, string>;
  fetchImpl?: typeof fetch;
  endpoint?: string;
}): Promise<FlushTelemetryResult> {
  const store = options?.store || defaultStore;
  const endpoint = options?.endpoint || '/api/telemetry';
  const fetchFn = options?.fetchImpl || (typeof fetch !== 'undefined' ? fetch : undefined);

  const pending = await store.getAll();
  if (pending.length === 0) {
    return { syncedBatches: 0, syncedEvents: 0, remainingBatches: 0, failedBatches: 0 };
  }

  if (!fetchFn || (typeof navigator !== 'undefined' && navigator.onLine === false)) {
    return {
      syncedBatches: 0,
      syncedEvents: 0,
      remainingBatches: pending.length,
      failedBatches: 0,
    };
  }

  const extraHeaders = options?.getHeaders ? options.getHeaders() : {};
  let syncedBatches = 0;
  let syncedEvents = 0;
  let failedBatches = 0;

  for (const batch of pending) {
    try {
      const response = await fetchFn(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...extraHeaders,
        },
        body: JSON.stringify({
          sessionId: batch.sessionId,
          patientId: batch.patientId,
          targetBpm: batch.targetBpm,
          events: batch.events,
        }),
      });

      if (response.ok) {
        await store.delete(batch.id);
        syncedBatches += 1;
        syncedEvents += batch.events.length;
      } else {
        failedBatches += 1;
        await store.put({ ...batch, attempts: batch.attempts + 1 });
        // Se for 401/403 ou 5xx, interrompe o lote atual para tentar novamente depois
        if (response.status === 401 || response.status === 403 || response.status >= 500) {
          break;
        }
      }
    } catch {
      failedBatches += 1;
      await store.put({ ...batch, attempts: batch.attempts + 1 });
      break;
    }
  }

  const remaining = await store.getAll();
  return {
    syncedBatches,
    syncedEvents,
    remainingBatches: remaining.length,
    failedBatches,
  };
}
