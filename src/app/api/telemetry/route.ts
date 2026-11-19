import { TouchLatencyRecord } from '../../../components/audio/PentatonicSession.tsx';
import { supabase } from '../../../lib/supabaseClient.ts';

export interface TelemetryIngestionPayload {
  sessionId?: string;
  patientId?: string;
  targetBpm?: number;
  events: TouchLatencyRecord[];
}

export interface TelemetryIngestionResponse {
  success: boolean;
  ingestedCount: number;
  metrics: {
    meanLatencyMs: number;
    stdDevLatencyMs: number;
    meanRhythmicDeviationMs: number;
    syncPrecisionPct: number;
  };
  persistedToDatabase: boolean;
  timestamp: string;
}

// Buffer em memória para ambientes locais sem banco PostgreSQL ativo
const inMemoryTelemetryStore: Array<TouchLatencyRecord & { sessionId: string; patientId: string }> =
  [];

/**
 * POST /api/telemetry
 * Ingestão de logs temporais de latência motora e sincronismo rítmico.
 */
export async function POST(request: Request): Promise<Response> {
  try {
    const body = (await request.json()) as TelemetryIngestionPayload;
    const events = Array.isArray(body.events) ? body.events : [];

    if (events.length === 0) {
      return Response.json(
        { success: false, error: 'Nenhum evento de telemetria informado.' },
        { status: 400 }
      );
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

    const sumLatency = events.reduce((acc, item) => acc + item.motorLatencyMs, 0);
    const meanLatencyMs = Math.round(sumLatency / events.length);

    const variance =
      events.reduce((acc, item) => acc + Math.pow(item.motorLatencyMs - meanLatencyMs, 2), 0) /
      events.length;
    const stdDevLatencyMs = Math.round(Math.sqrt(variance));

    const sumDeviation = events.reduce((acc, item) => acc + item.rhythmicDeviationMs, 0);
    const meanRhythmicDeviationMs = Math.round(sumDeviation / events.length);
    const syncPrecisionPct = Number(
      Math.min(99, Math.max(40, 100 - meanRhythmicDeviationMs * 0.45)).toFixed(1)
    );

    let persistedToDatabase = false;
    if (supabase.isConfigured()) {
      try {
        const rows = events.map((ev) => ({
          sessao_id: sessionId,
          paciente_id: patientId,
          nota_acionada: ev.note,
          latencia_motora_ms: ev.motorLatencyMs,
          desvio_ritmico_ms: ev.rhythmicDeviationMs,
          bpm_alvo: ev.targetBpm,
          registrado_em: new Date(ev.timestamp).toISOString(),
        }));
        const { error } = await supabase.from('telemetria_toques').insert(rows);
        persistedToDatabase = !error;
      } catch {
        persistedToDatabase = false;
      }
    }

    const responsePayload: TelemetryIngestionResponse = {
      success: true,
      ingestedCount: events.length,
      metrics: {
        meanLatencyMs,
        stdDevLatencyMs,
        meanRhythmicDeviationMs,
        syncPrecisionPct,
      },
      persistedToDatabase,
      timestamp: new Date().toISOString(),
    };

    return Response.json(responsePayload, { status: 201 });
  } catch {
    return Response.json(
      { success: false, error: 'Falha ao processar payload de telemetria.' },
      { status: 400 }
    );
  }
}

/**
 * GET /api/telemetry
 * Retorna os registros recentes de telemetria neuromotora.
 */
export async function GET(): Promise<Response> {
  return Response.json(
    {
      count: inMemoryTelemetryStore.length,
      events: inMemoryTelemetryStore.slice(0, 50),
    },
    { status: 200 }
  );
}

