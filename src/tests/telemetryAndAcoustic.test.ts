import { describe, it, expect } from 'vitest';
import { computeTelemetryMetrics } from '../server/routes/telemetry.ts';
import { buildTherapeuticTelemetryReport, sanitizePdfText } from '../utils/clinicalPdfExport.ts';
import { THERAPEUTIC_TONES_CATALOG } from '../data/therapeuticTonesData.ts';
import { soundEngine } from '../audio/soundEngine.ts';
import { redactSensitiveData } from '../server/logger.ts';
import {
  AcousticParameters,
  ClinicalReportSchema,
  ClinicalSessionData,
  PatientProfile,
} from '../types/clinical.ts';

describe('Cálculo de Telemetria Neuromotora', () => {
  it('calcula latência média, desvio padrão, desvio rítmico e precisão de sincronia corretamente', () => {
    const metrics = computeTelemetryMetrics([
      { id: 't1', note: 'C4', timestamp: 1000, motorLatencyMs: 400, rhythmicDeviationMs: -20, targetBpm: 60 },
      { id: 't2', note: 'D4', timestamp: 2000, motorLatencyMs: 440, rhythmicDeviationMs: 20, targetBpm: 60 },
      { id: 't3', note: 'E4', timestamp: 3000, motorLatencyMs: 480, rhythmicDeviationMs: 20, targetBpm: 60 },
    ]);

    expect(metrics.meanLatencyMs).toBe(440);
    expect(metrics.stdDevLatencyMs).toBe(33);
    expect(metrics.meanRhythmicDeviationMs).toBe(20);
    expect(metrics.syncPrecisionPct).toBe(91);
  });

  it('retorna zeros quando a lista de eventos está vazia', () => {
    expect(computeTelemetryMetrics([])).toEqual({
      meanLatencyMs: 0,
      stdDevLatencyMs: 0,
      meanRhythmicDeviationMs: 0,
      syncPrecisionPct: 0,
    });
  });

  it('classifica fadiga sensorial e ganho significativo corretamente no relatório interoperável', () => {
    const patient: PatientProfile = {
      id: 'p1',
      nome: 'Paciente Teste',
      idade: 8,
      diagnostico_base: 'TEA Nível 2',
      perfil_sensorial: 'Hipersensibilidade >4.2kHz',
      nivel_suporte: 'Nível 2 (Moderado)',
      protocolo_ativo: 'RAS',
      terapeuta_responsavel: 'Terapeuta',
      prontuario: 'NH-TEST-01',
      status: 'Em Sessão',
    };

    const session: ClinicalSessionData = {
      sessao_numero: 5,
      data_iso: '2026-10-01T10:00:00.000Z',
      duracao_segundos: 900,
      duracao_minutos: 15,
      pressao_sonora_media_dba: 58,
      latencia_media_ms: 680,
      latencia_basal_ms: 800,
      reducao_latencia_percentual: 15,
      desvio_padrao_latencia_ms: 95,
      precisao_sincronia_percentual: 70,
      offset_medio_ms: 45,
      indice_sincronia_escore: 7.0,
      aderencia_semanal_minutos: 40,
      pontos_telemetria: [],
    };

    const prescription: AcousticParameters = {
      bpm: 60,
      escala: 'Pentatônica Maior',
      numero_notas: 5,
      timbre_global: 'Madeira Macia',
      timbres_ativos: ['Madeira Macia'],
      limiter_65dba: true,
      ataque_suave_anti_sobressalto: true,
      filtro_corte_khz: 4.0,
      envelope_ataque_ms: 65,
      envelope_decaimento_s: 1.8,
      metronomo_sonoro_ativo: false,
    };

    const baseReport: ClinicalReportSchema = {
      paciente: {
        id: patient.prontuario,
        nome: patient.nome,
        idade: patient.idade,
        diagnostico_base: patient.diagnostico_base,
        perfil_sensorial: patient.perfil_sensorial,
      },
      sessao_analisada: {
        sessao_numero: 5,
        data_iso: session.data_iso,
        duracao_minutos: 15,
        protocolo_nmt: 'RAS',
        bpm_configurado: 60,
        escala_utilizada: 'Pentatônica Maior',
        pressao_sonora_media_dba: 58,
      },
      telemetria_quantitativa: {
        latencia_motora_media_ms: 680,
        latencia_basal_ms: 800,
        reducao_latencia_percentual: 15,
        desvio_padrao_latencia_ms: 95,
        precisao_sincronia_percentual: 70,
        offset_medio_ms: 45,
        indice_sincronia_escore: 7.0,
        aderencia_semanal_minutos: 40,
      },
      analise_comportamental_e_clinica: {
        linguagem_afirmativa_neurodivergente: true,
        ganhos_autorregulacao: 'Progresso moderado.',
        evolucao_latencia_motora: 'Redução de 15%.',
        nivel_engajamento: 'Bom engajamento.',
        sinais_sobrecarga_sensorial: {
          identificados: true,
          momento_minutos: 6,
          padrao_observado: 'Oscilação transitória.',
          gatilho_provavel: 'Exposição contínua.',
        },
      },
      prescricao_musical_dinamica: {
        bpm_recomendado: 58,
        escala_recomendada: 'Dórico Suave',
        timbres_indicados: ['Madeira Macia'],
        limiter_teto_dba: 65,
        justificativa_nmt: 'Desaceleração autonômica.',
      },
      orientacoes_para_tutor_e_terapeuta: {
        orientacao_cuidador: 'Sessões curtas.',
        parecer_terapeuta: 'Manter pausas.',
      },
    };

    const fatigueReport = buildTherapeuticTelemetryReport(baseReport, patient, session, prescription);
    expect(fatigueReport.overall_progress_status).toBe('sensory_fatigue_detected');

    const significantGainReport = buildTherapeuticTelemetryReport(
      {
        ...baseReport,
        telemetria_quantitativa: {
          ...baseReport.telemetria_quantitativa,
          reducao_latencia_percentual: 40,
        },
      },
      patient,
      session,
      prescription
    );
    expect(significantGainReport.overall_progress_status).toBe('significant_gain');
  });
});

describe('Salvaguardas Acústicas e Privacidade de Logs', () => {
  it('garante que todos os 40 timbres operam dentro da janela segura NMT (45 a 85 BPM)', () => {
    for (const tone of THERAPEUTIC_TONES_CATALOG) {
      expect(tone.bpmIdeal).toBeGreaterThanOrEqual(45);
      expect(tone.bpmIdeal).toBeLessThanOrEqual(85);
    }
  });

  it('alterna corretamente o estado de Pausa Sensorial de Emergência no soundEngine', () => {
    soundEngine.emergencyMute();
    expect(soundEngine.isEmergencyMuted()).toBe(true);

    soundEngine.unmute();
    expect(soundEngine.isEmergencyMuted()).toBe(false);
  });

  it('remove dados pessoais (PII) do logger estruturado', () => {
    const sanitized = redactSensitiveData({
      email: 'paciente@clinica.com.br',
      telefone: '(11) 98765-4321',
      authorization: 'Bearer segredo123',
      observacao: 'Contato em teste@exemplo.com CPF 123.456.789-00',
      statusCode: 200,
    }) as Record<string, unknown>;

    expect(sanitized.email).toBe('[REDACTED]');
    expect(sanitized.telefone).toBe('[REDACTED]');
    expect(sanitized.authorization).toBe('[REDACTED]');
    expect(sanitized.observacao).toBe('Contato em [REDACTED_EMAIL] CPF [REDACTED_CPF]');
    expect(sanitized.statusCode).toBe(200);
  });

  it('sanitiza caracteres fora do WinAnsi (<=, em-dash, emojis) antes da geração de PDF', () => {
    const clean = sanitizePdfText('Teto ≤65 dBA — revisão clínica 🌱 → OK');
    expect(clean).toBe('Teto <=65 dBA - revisão clínica -> OK');
  });
});
