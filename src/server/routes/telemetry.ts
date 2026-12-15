import { Response, Router } from 'express';
import { TouchLatencyRecord } from '../../components/audio/PentatonicSession.tsx';
import { createRateLimiter } from '../security.ts';
import {
  ClinicalAuthenticatedRequest,
  getSupabaseAdminClient,
  recordClinicalAudit,
  requireClinicalRole,
} from '../auth.ts';

export const telemetryRouter = Router();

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

// Buffer em memória para ambientes locais sem banco PostgreSQL ativo
const inMemoryTelemetryStore: Array<TouchLatencyRecord & { sessionId: string; patientId: string }> = [];

telemetryRouter.post(
  '/api/telemetry',
  createRateLimiter(60, 60 * 1000),
  requireClinicalRole,
  async (req: ClinicalAuthenticatedRequest, res: Response) => {
    try {
      const body = (req.body || {}) as TelemetryIngestionPayload;
      const events = Array.isArray(body.events) ? body.events : [];

      if (events.length === 0) {
        return res.status(400).json({
          success: false,
          error: 'Nenhum evento de telemetria informado.',
        });
      }

      const sessionId = body.sessionId || `sess-${Date.now()}`;
      const patientId = body.patientId || 'NH-48291';

      for (const ev of events) {
        inMemoryTelemetryStore.unshift({
          ...ev,
          sessionId,
          patientId,
        });
      }
      if (inMemoryTelemetryStore.length > 500) {
        inMemoryTelemetryStore.length = 500;
      }

      const metrics = computeTelemetryMetrics(events);

      let persistedToDatabase = false;
      const adminClient = getSupabaseAdminClient();
      if (adminClient) {
        try {
          const rows = events.map((ev, idx) => ({
            sessao_id: sessionId,
            paciente_id: patientId,
            timestamp_ms: ev.timestamp,
            pad_index: idx,
            pad_name: ev.note,
            latencia_ms: ev.motorLatencyMs,
            offset_ritmico_ms: ev.rhythmicDeviationMs,
            sincronia_alcancada: Math.abs(ev.rhythmicDeviationMs) <= 60,
            pressao_sonora_dba: 58.0,
          }));
          const { error } = await adminClient.from('telemetria_toques').insert(rows);
          persistedToDatabase = !error;
        } catch {
          persistedToDatabase = false;
        }
      }

      await recordClinicalAudit({
        req,
        acao: 'CREATE',
        recursoTipo: 'telemetria',
        recursoId: sessionId,
        pacienteProntuario: patientId,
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
    } catch (err) {
      console.error('Erro em POST /api/telemetry:', err);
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
      const payload = {
        count: inMemoryTelemetryStore.length,
        events: inMemoryTelemetryStore.slice(0, 50),
      };

      await recordClinicalAudit({
        req,
        acao: 'READ',
        recursoTipo: 'telemetria',
        statusHttp: 200,
        metadados: { registros_retornados: payload.events.length },
      });

      return res.status(200).json(payload);
    } catch (err) {
      console.error('Erro em GET /api/telemetry:', err);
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
