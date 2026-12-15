import { describe, it, expect, vi } from 'vitest';
import {
  createInMemoryTelemetryStore,
  enqueueTelemetryBatch,
  flushPendingTelemetry,
  getPendingTelemetryEventCount,
  listPendingTelemetryBatches,
} from '../lib/offlineTelemetryDb.ts';

describe('Telemetria Offline (fila local e sincronização automática)', () => {
  it('enfileira eventos offline e sincroniza com cabeçalhos autenticados quando a conexão retorna', async () => {
    const store = createInMemoryTelemetryStore();

    await enqueueTelemetryBatch(
      {
        sessionId: 'sess-NH-48291-14',
        patientId: 'NH-48291',
        targetBpm: 64,
        events: [
          {
            id: 'ev-1',
            note: 'C4',
            timestamp: 1700000001000,
            motorLatencyMs: 420,
            rhythmicDeviationMs: -18,
            targetBpm: 64,
          },
          {
            id: 'ev-2',
            note: 'E4',
            timestamp: 1700000002000,
            motorLatencyMs: 390,
            rhythmicDeviationMs: 12,
            targetBpm: 64,
          },
        ],
      },
      store
    );

    expect(await getPendingTelemetryEventCount(store)).toBe(2);

    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      status: 201,
    } as Response);

    const result = await flushPendingTelemetry({
      store,
      getHeaders: () => ({ Authorization: 'Bearer token-clinico-valido' }),
      fetchImpl: mockFetch as unknown as typeof fetch,
    });

    expect(result).toEqual({
      syncedBatches: 1,
      syncedEvents: 2,
      remainingBatches: 0,
      failedBatches: 0,
    });
    expect(await getPendingTelemetryEventCount(store)).toBe(0);
    expect(mockFetch).toHaveBeenCalledTimes(1);
    const [url, init] = mockFetch.mock.calls[0];
    expect(url).toBe('/api/telemetry');
    expect((init?.headers as Record<string, string>)?.Authorization).toBe(
      'Bearer token-clinico-valido'
    );
  });

  it('mantém os eventos na fila local e incrementa tentativas em falha de rede ou erro 503', async () => {
    const store = createInMemoryTelemetryStore();

    await enqueueTelemetryBatch(
      {
        sessionId: 'sess-NH-48291-15',
        patientId: 'NH-48291',
        targetBpm: 60,
        events: [
          {
            id: 'ev-net-1',
            note: 'G4',
            timestamp: 1700000003000,
            motorLatencyMs: 450,
            rhythmicDeviationMs: 25,
            targetBpm: 60,
          },
        ],
      },
      store
    );

    const failingFetch = vi.fn().mockRejectedValue(new Error('Network offline'));
    const failResult = await flushPendingTelemetry({
      store,
      fetchImpl: failingFetch as unknown as typeof fetch,
    });

    expect(failResult.syncedBatches).toBe(0);
    expect(failResult.remainingBatches).toBe(1);
    expect(failResult.failedBatches).toBe(1);

    const pending = await listPendingTelemetryBatches(store);
    expect(pending).toHaveLength(1);
    expect(pending[0].attempts).toBe(1);

    // Simula erro temporário 503 do servidor
    const serverErrorFetch = vi.fn().mockResolvedValue({ ok: false, status: 503 } as Response);
    const retryResult = await flushPendingTelemetry({
      store,
      fetchImpl: serverErrorFetch as unknown as typeof fetch,
    });

    expect(retryResult.remainingBatches).toBe(1);
    const pendingAfter503 = await listPendingTelemetryBatches(store);
    expect(pendingAfter503[0].attempts).toBe(2);
  });
});
