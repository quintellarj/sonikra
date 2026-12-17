import { Response, Router } from 'express';
import { TouchLatencyRecord } from '../../components/audio/PentatonicSession.tsx';
import { createRateLimiter } from '../security.ts';
import {
  ClinicalAuthenticatedRequest,
  createUserRlsSupabaseClient,
  recordClinicalAudit,
  requireClinicalRole,
  verifyClinicalPatientAccess,
} from '../auth.ts';
import { logger } from '../logger.ts';

export const telemetryRouter = Router();

export const MAX_TELEMETRY_EVENTS_PER_BATCH = 200;
const ALLOWED_TELEMETRY_NOTES = new Set<TouchLatencyRecord['note']>(['C4', 'D4', 'E4', 'G4', 'A4']);

export interface TelemetryIngestionPayload {
  sessionId?: string;
  patientId?: string;
  targetBpm?: number;
  events: TouchLatencyRecord[];
}

export interface ComputedTelemetryMetrics {
  meanLatencyMs: number;
  stdDevLatencyMs: number;
  meanRhythmicDeviationMs: number;
  syncPrecisionPct: number;
}

export interface ScopedTelemetryRecord extends TouchLatencyRecord {
  sessionId: string;
  patientId: string;
  ownerUsuarioId: string;
}

export function validateTelemetryEvents(
  rawEvents: unknown
): { valid: true; events: TouchLatencyRecord[] } | { valid: false; error: string } {
  if (!Array.isArray(rawEvents) || rawEvents.length === 0) {
    return { valid: false, error: 'Nenhum evento de telemetria informado.' };
  }

  if (rawEvents.length > MAX_TELEMETRY_EVENTS_PER_BATCH) {
    return {
      valid: false,
      error: `Lote excede o limite máximo de ${MAX_TELEMETRY_EVENTS_PER_BATCH} eventos por requisição.`,
    };
  }

  const sanitized: TouchLatencyRecord[] = [];
  for (const item of rawEvents) {
    if (!item || typeof item !== 'object') {
      return { valid: false, error: 'Formato de evento de telemetria inválido.' };
    }
    const ev = item as Partial<TouchLatencyRecord>;
    if (
      typeof ev.motorLatencyMs !== 'number' ||
      !Number.isFinite(ev.motorLatencyMs) ||
      ev.motorLatencyMs < 0 ||
      ev.motorLatencyMs > 60000
    ) {
      return { valid: false, error: 'Valor inválido de motorLatencyMs no lote de telemetria.' };
    }
    if (
      typeof ev.rhythmicDeviationMs !== 'number' ||
      !Number.isFinite(ev.rhythmicDeviationMs) ||
      ev.rhythmicDeviationMs < -60000 ||
      ev.rhythmicDeviationMs > 60000
    ) {
      return { valid: false, error: 'Valor inválido de rhythmicDeviationMs no lote de telemetria.' };
    }
    if (typeof ev.timestamp !== 'number' || !Number.isFinite(ev.timestamp) || ev.timestamp <= 0) {
      return { valid: false, error: 'Timestamp inválido no lote de telemetria.' };
    }
    if (
      typeof ev.note !== 'string' ||
      !ALLOWED_TELEMETRY_NOTES.has(ev.note.trim() as TouchLatencyRecord['note'])
    ) {
      return { valid: false, error: 'Nota musical inválida no lote de telemetria.' };
    }

    const safeNote = ev.note.trim() as TouchLatencyRecord['note'];
    sanitized.push({
      id: typeof ev.id === 'string' && ev.id.trim() ? ev.id.trim().slice(0, 64) : `ev-${sanitized.length}`,
      note: safeNote,
      timestamp: ev.timestamp,
      motorLatencyMs: ev.motorLatencyMs,
      rhythmicDeviationMs: ev.rhythmicDeviationMs,
      targetBpm:
        typeof ev.targetBpm === 'number' && Number.isFinite(ev.targetBpm) && ev.targetBpm > 0
          ? Math.min(240, Math.max(20, ev.targetBpm))
          : 60,
    });
  }

  return { valid: true, events: sanitized };
}

export function computeTelemetryMetrics(events: TouchLatencyRecord[]): ComputedTelemetryMetrics {
  if (!events.length) {
    return {
      meanLatencyMs: 0,
      stdDevLatencyMs: 0,
      meanRhythmicDeviationMs: 0,
      syncPrecisionPct: 0,
    };
  }

  const sumLatency = events.reduce((acc, item) => acc + item.motorLatencyMs, 0);
  const meanLatencyMs = Math.round(sumLatency / events.length);

  const variance =
    events.reduce((acc, item) => acc + Math.pow(item.motorLatencyMs - meanLatencyMs, 2), 0) /
    events.length;
  const stdDevLatencyMs = Math.round(Math.sqrt(variance));

  const sumDeviation = events.reduce((acc, item) => acc + Math.abs(item.rhythmicDeviationMs), 0);
  const meanRhythmicDeviationMs = Math.round(sumDeviation / events.length);
  const syncPrecisionPct = Number(
    Math.min(99, Math.max(40, 100 - meanRhythmicDeviationMs * 0.45)).toFixed(1)
  );

  return {
    meanLatencyMs,
    stdDevLatencyMs,
    meanRhythmicDeviationMs,
    syncPrecisionPct,
  };
}

// Buffer em memória particionado por profissional (usado apenas em fallback local sem DB)
const inMemoryTelemetryStore: ScopedTelemetryRecord[] = [];

export function getScopedInMemoryTelemetry(
  usuarioId: string,
  role: 'admin' | 'terapeuta',
  patientId?: string
): ScopedTelemetryRecord[] {
  return inMemoryTelemetryStore
    .filter((entry) => {
      const ownerAllowed = role === 'admin' || entry.ownerUsuarioId === usuarioId;
      const patientMatches = !patientId || entry.patientId === patientId;
      return ownerAllowed && patientMatches;
    })
    .slice(0, 50);
}

export function resetInMemoryTelemetryStore(): void {
  inMemoryTelemetryStore.length = 0;
}

telemetryRouter.post(
  '/api/telemetry',
  createRateLimiter(60, 60 * 1000),
  requireClinicalRole,
  async (req: ClinicalAuthenticatedRequest, res: Response) => {
    try {
      const body = (req.body || {}) as TelemetryIngestionPayload;
      const validation = validateTelemetryEvents(body.events);
      if (!validation.valid) {
        return res.status(400).json({
          success: false,
          error: validation.error,
          code: 'INVALID_TELEMETRY_PAYLOAD',
        });
      }

      const events = validation.events;
      const rawPatientId = typeof body.patientId === 'string' ? body.patientId.trim() : '';
      if (!rawPatientId || rawPatientId.length > 80) {
        return res.status(400).json({
          success: false,
          error: 'Identificador de paciente (patientId) obrigatório e válido.',
          code: 'PATIENT_ID_REQUIRED',
        });
      }

      // C-03 (LGPD Art. 11 / BOLA): valida autorização do profissional sobre o paciente antes de gravar
      const access = await verifyClinicalPatientAccess(req, rawPatientId);
      if (!access.allowed) {
        await recordClinicalAudit({
          req,
          acao: 'ACCESS_DENIED',
          recursoTipo: 'telemetria',
          pacienteProntuario: rawPatientId,
          statusHttp: 403,
          metadados: { motivo: access.reason || 'paciente_nao_autorizado' },
        });
        return res.status(403).json({
          success: false,
          error: 'Acesso negado: profissional sem vínculo LGPD autorizado para este paciente.',
          code: 'PATIENT_ACCESS_DENIED',
        });
      }

      const sessionId =
        typeof body.sessionId === 'string' && body.sessionId.trim()
          ? body.sessionId.trim().slice(0, 100)
          : `sess-${Date.now()}`;
      const ownerUsuarioId = req.clinicalUser!.usuarioId;

      const metrics = computeTelemetryMetrics(events);

      // Persistência sob RLS do próprio usuário autenticado (nunca ignora RLS via service_role)
      let persistedToDatabase = false;
      const rlsClient = createUserRlsSupabaseClient(req.clinicalUser!.accessToken);
      if (rlsClient && access.resolvedPatientUuid) {
        try {
          const rows = events.map((ev, idx) => ({
            sessao_id: sessionId,
            paciente_id: access.resolvedPatientUuid,
            timestamp_ms: ev.timestamp,
            pad_index: idx,
            pad_name: ev.note,
            latencia_ms: ev.motorLatencyMs,
            offset_ritmico_ms: ev.rhythmicDeviationMs,
            sincronia_alcancada: Math.abs(ev.rhythmicDeviationMs) <= 60,
            pressao_sonora_dba: 58.0,
          }));
          const { error } = await rlsClient.from('telemetria_toques').insert(rows);
          persistedToDatabase = !error;
        } catch {
          persistedToDatabase = false;
        }
      }

      if (!persistedToDatabase) {
        for (const ev of events) {
          inMemoryTelemetryStore.unshift({
            ...ev,
            sessionId,
            patientId: rawPatientId,
            ownerUsuarioId,
          });
        }
        if (inMemoryTelemetryStore.length > 500) {
          inMemoryTelemetryStore.length = 500;
        }
      }

      await recordClinicalAudit({
        req,
        acao: 'CREATE',
        recursoTipo: 'telemetria',
        recursoId: sessionId,
        pacienteProntuario: rawPatientId,
        statusHttp: 201,
        metadados: { total_eventos: events.length, persistedToDatabase },
      });

      return res.status(201).json({
        success: true,
        ingestedCount: events.length,
        metrics,
        persistedToDatabase,
        timestamp: new Date().toISOString(),
      });
    } catch (err: any) {
      logger.error('telemetry_post_error', { reason: err?.message || 'unknown' });
      await recordClinicalAudit({
        req,
        acao: 'CREATE',
        recursoTipo: 'telemetria',
        recursoId: req.body?.sessionId || null,
        pacienteProntuario: req.body?.patientId || null,
        statusHttp: 500,
      });
      return res.status(500).json({ success: false, error: 'Falha ao ingerir telemetria.' });
    }
  }
);

telemetryRouter.get(
  '/api/telemetry',
  createRateLimiter(60, 60 * 1000),
  requireClinicalRole,
  async (req: ClinicalAuthenticatedRequest, res: Response) => {
    try {
      const requestedPatientId =
        typeof req.query.patientId === 'string' ? req.query.patientId.trim() : '';

      let resolvedPatientUuid: string | null = null;
      if (requestedPatientId) {
        const access = await verifyClinicalPatientAccess(req, requestedPatientId);
        if (!access.allowed) {
          await recordClinicalAudit({
            req,
            acao: 'ACCESS_DENIED',
            recursoTipo: 'telemetria',
            pacienteProntuario: requestedPatientId,
            statusHttp: 403,
            metadados: { motivo: access.reason || 'paciente_nao_autorizado' },
          });
          return res.status(403).json({
            success: false,
            error: 'Acesso negado: profissional sem vínculo LGPD autorizado para consultar este paciente.',
            code: 'PATIENT_ACCESS_DENIED',
          });
        }
        resolvedPatientUuid = access.resolvedPatientUuid;
      }

      // Consulta primária no Supabase sob RLS do usuário autenticado (sem vazamento cross-tenant)
      const rlsClient = createUserRlsSupabaseClient(req.clinicalUser!.accessToken);
      if (rlsClient) {
        try {
          let query = rlsClient
            .from('telemetria_toques')
            .select(
              'id, sessao_id, paciente_id, timestamp_ms, pad_name, latencia_ms, offset_ritmico_ms, pressao_sonora_dba, criado_em'
            )
            .order('criado_em', { ascending: false })
            .limit(50);

          if (resolvedPatientUuid) {
            query = query.eq('paciente_id', resolvedPatientUuid);
          }

          const { data, error } = await query;
          if (!error && Array.isArray(data)) {
            const payload = {
              count: data.length,
              source: 'supabase_rls',
              events: data,
            };

            await recordClinicalAudit({
              req,
              acao: 'READ',
              recursoTipo: 'telemetria',
              pacienteProntuario: requestedPatientId || null,
              statusHttp: 200,
              metadados: { registros_retornados: data.length, source: 'supabase_rls' },
            });

            return res.status(200).json(payload);
          }
        } catch {
          // Fallback controlado para buffer particionado em ambiente sem DB
        }
      }

      const scopedEvents = getScopedInMemoryTelemetry(
        req.clinicalUser!.usuarioId,
        req.clinicalUser!.role,
        requestedPatientId || undefined
      );

      const payload = {
        count: scopedEvents.length,
        source: 'memory_scoped',
        events: scopedEvents.map(({ ownerUsuarioId: _owner, ...pub }) => pub),
      };

      await recordClinicalAudit({
        req,
        acao: 'READ',
        recursoTipo: 'telemetria',
        pacienteProntuario: requestedPatientId || null,
        statusHttp: 200,
        metadados: { registros_retornados: payload.events.length, source: 'memory_scoped' },
      });

      return res.status(200).json(payload);
    } catch (err: any) {
      logger.error('telemetry_get_error', { reason: err?.message || 'unknown' });
      await recordClinicalAudit({
        req,
        acao: 'READ',
        recursoTipo: 'telemetria',
        statusHttp: 500,
      });
      return res.status(500).json({ success: false, error: 'Falha ao consultar telemetria.' });
    }
  }
);
