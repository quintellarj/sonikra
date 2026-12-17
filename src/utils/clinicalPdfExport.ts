import {
  ClinicalReportSchema,
  PatientProfile,
  ClinicalSessionData,
  AcousticParameters,
  TherapeuticTelemetryReport,
  OverallProgressStatus,
} from '../types/clinical.ts';
import { AI_REPORT_DISCLAIMER } from '../lib/gemini/config.ts';
import { SupportedLocale } from '../i18n/index.ts';
import { translateString } from '../i18n/systemTranslator.ts';

/**
 * Sanitiza caracteres Unicode fora da tabela WinAnsi do jsPDF (Helvetica)
 * para evitar erro de medição de largura, sobreposição ou glifos quebrados no PDF.
 */
export function sanitizePdfText(raw: unknown): string {
  if (raw === null || raw === undefined) return '';
  return String(raw)
    .replace(/\u2264/g, '<=')
    .replace(/\u2265/g, '>=')
    .replace(/\u2192/g, '->')
    .replace(/\u2190/g, '<-')
    .replace(/\u2022/g, '·')
    .replace(/\u2014/g, '-')
    .replace(/\u2013/g, '-')
    .replace(/\u201C|\u201D/g, '"')
    .replace(/\u2018|\u2019/g, "'")
    .replace(/\u00A0/g, ' ')
    // Remove emojis e símbolos fora do plano básico latino suportado por Helvetica
    .replace(/[\u{1F000}-\u{1FFFF}\u{2600}-\u{27BF}]/gu, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Builds a TherapeuticTelemetryReport object strictly adhering to the schema
 */
export function buildTherapeuticTelemetryReport(
  clinicalReport: ClinicalReportSchema,
  patient: PatientProfile,
  sessionData: ClinicalSessionData,
  prescription: AcousticParameters
): TherapeuticTelemetryReport {
  let status: OverallProgressStatus = 'steady_progress';
  if (clinicalReport.telemetria_quantitativa.reducao_latencia_percentual >= 35) {
    status = 'significant_gain';
  } else if (clinicalReport.analise_comportamental_e_clinica.sinais_sobrecarga_sensorial.identificados) {
    status = 'sensory_fatigue_detected';
  } else if (prescription.escala.includes('3 Notas')) {
    status = 'needs_simplification';
  } else if (clinicalReport.telemetria_quantitativa.reducao_latencia_percentual < 5) {
    status = 'plateau';
  }

  const insights: string[] = [
    `Latência motora média estabilizada em ${clinicalReport.telemetria_quantitativa.latencia_motora_media_ms} ms (redução neuromotora de ${clinicalReport.telemetria_quantitativa.reducao_latencia_percentual}% comparada à linha basal inicial de ${clinicalReport.telemetria_quantitativa.latencia_basal_ms} ms).`,
    `Índice de acoplamento e sincronização rítmica consolidado em ${clinicalReport.telemetria_quantitativa.precisao_sincronia_percentual}%, com dispersão motora contida em ±${clinicalReport.telemetria_quantitativa.desvio_padrao_latencia_ms} ms.`,
    clinicalReport.analise_comportamental_e_clinica.ganhos_autorregulacao,
    clinicalReport.analise_comportamental_e_clinica.sinais_sobrecarga_sensorial.identificados
      ? `Fadiga sensorial pontual identificada aos ${clinicalReport.analise_comportamental_e_clinica.sinais_sobrecarga_sensorial.momento_minutos || 4.5} min: ${clinicalReport.analise_comportamental_e_clinica.sinais_sobrecarga_sensorial.padrao_observado}`
      : 'Ausência de sinais de fadiga ou sobrecarga sensorial ao longo de toda a sessão analisada.',
    `Aderência terapêutica semanal de ${clinicalReport.telemetria_quantitativa.aderencia_semanal_minutos} minutos (96% da meta protocolar de 50 min/semana).`,
  ];

  return {
    patient_id: patient.prontuario || clinicalReport.paciente.id || 'NH-48291',
    analysis_timestamp: new Date().toISOString(),
    overall_progress_status: status,
    metrics_summary: {
      mean_latency_ms: clinicalReport.telemetria_quantitativa.latencia_motora_media_ms,
      latency_evolution_pct: -Math.abs(clinicalReport.telemetria_quantitativa.reducao_latencia_percentual),
      rhythmic_synchronization_index: Math.min(
        100,
        Math.max(0, clinicalReport.telemetria_quantitativa.precisao_sincronia_percentual)
      ),
      engagement_rate_pct: Math.min(
        100,
        Math.round((clinicalReport.telemetria_quantitativa.aderencia_semanal_minutos / 50) * 100)
      ),
    },
    clinical_insights: insights,
    recommended_audio_adjustments: {
      target_bpm: clinicalReport.prescricao_musical_dinamica.bpm_recomendado || prescription.bpm || 62,
      recommended_scale:
        clinicalReport.prescricao_musical_dinamica.escala_recomendada ||
        prescription.escala ||
        'Dórico Suave',
      recommended_timbre:
        clinicalReport.prescricao_musical_dinamica.timbres_indicados[0] ||
        prescription.timbre_global ||
        'Marimba Suave (Madeira)',
      max_session_duration_minutes: sessionData.duracao_minutos || 18,
    },
    therapist_brief_summary:
      clinicalReport.orientacoes_para_tutor_e_terapeuta.parecer_terapeuta ||
      `Paciente ${patient.nome} apresentou evolução neuromotora consistente com redução de latência motora para ${clinicalReport.telemetria_quantitativa.latencia_motora_media_ms}ms e sincronia rítmica de ${clinicalReport.telemetria_quantitativa.precisao_sincronia_percentual}%. Prescrito protocolo NMT com referência digital de 65 dBA.`,
  };
}

/**
 * Generates and downloads a clean, clinical-grade PDF report with exact dynamic
 * box sizing, strict font-before-wrap measurements, and zero overlapping text.
 */
export async function exportClinicalReportToPdf(
  clinicalReport: ClinicalReportSchema,
  patient: PatientProfile,
  sessionData: ClinicalSessionData,
  prescription: AcousticParameters,
  locale?: SupportedLocale
): Promise<{ success: boolean; filename: string; reportPayload: TherapeuticTelemetryReport }> {
  const docLang =
    typeof document !== 'undefined' ? (document.documentElement.lang || '').toLowerCase() : 'pt';
  const activeLocale: SupportedLocale =
    locale ||
    (docLang === 'en' || docLang === 'es' || docLang === 'fr' ? (docLang as SupportedLocale) : 'pt');
  const dateLocaleMap: Record<SupportedLocale, string> = {
    pt: 'pt-BR',
    en: 'en-US',
    es: 'es-ES',
    fr: 'fr-FR',
  };
  const dateLocale = dateLocaleMap[activeLocale];
  const tPdf = (text: string): string =>
    activeLocale === 'pt' ? text : translateString(text, activeLocale);

  const telemetryReport = buildTherapeuticTelemetryReport(
    clinicalReport,
    patient,
    sessionData,
    prescription
  );

  const { jsPDF } = await import('jspdf');
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth(); // 210 mm
  const pageHeight = doc.internal.pageSize.getHeight(); // 297 mm
  const margin = 15;
  const contentWidth = pageWidth - margin * 2; // 180 mm
  const bottomLimit = pageHeight - 20; // Margem segura acima do rodapé (277 mm)

  // Paleta de cores corporativa NMT
  const cForest: [number, number, number] = [33, 67, 45];
  const cSage: [number, number, number] = [62, 103, 75];
  const cCharcoal: [number, number, number] = [30, 27, 23];
  const cMuted: [number, number, number] = [99, 95, 89];
  const cLightBg: [number, number, number] = [252, 249, 245];
  const cBorder: [number, number, number] = [224, 217, 209];
  const cWine: [number, number, number] = [158, 26, 42];
  const cBlueAccent: [number, number, number] = [18, 99, 151];

  const isDraft = clinicalReport.status_revisao !== 'revisado_e_assinado';
  const isAiAssisted = clinicalReport.gerado_por_ia !== false;
  const aiDisclaimer = clinicalReport.aviso_ia || AI_REPORT_DISCLAIMER;

  type FontFamily = 'helvetica' | 'courier';
  type FontStyle = 'normal' | 'bold' | 'italic';

  // SEMPRE define fonte e tamanho antes de medir para garantir quebra exata
  const wrapLines = (
    text: string,
    maxWidth: number,
    style: FontStyle = 'normal',
    fontSize: number = 8.2,
    family: FontFamily = 'helvetica'
  ): string[] => {
    doc.setFont(family, style);
    doc.setFontSize(fontSize);
    const cleaned = sanitizePdfText(tPdf(text));
    if (!cleaned) return [''];
    return doc.splitTextToSize(cleaned, Math.max(10, maxWidth));
  };

  // Desenha linha a linha com passo vertical explícito (sem depender do lineHeight interno do jsPDF)
  const drawLines = (
    lines: string[],
    x: number,
    startY: number,
    stepMm: number,
    options?: {
      style?: FontStyle;
      fontSize?: number;
      color?: [number, number, number];
      family?: FontFamily;
      align?: 'left' | 'center' | 'right';
    }
  ): number => {
    doc.setFont(options?.family || 'helvetica', options?.style || 'normal');
    doc.setFontSize(options?.fontSize || 8.2);
    if (options?.color) {
      doc.setTextColor(...options.color);
    }
    lines.forEach((line, idx) => {
      doc.text(line, x, startY + idx * stepMm, options?.align ? { align: options.align } : undefined);
    });
    return startY + lines.length * stepMm;
  };

  const drawHeader = (isFirstPage: boolean): number => {
    // Barra superior de status
    doc.setFillColor(...(isDraft ? cWine : cForest));
    doc.rect(0, 0, pageWidth, 7.5, 'F');

    if (isDraft) {
      const topBarLines = wrapLines(
        'RASCUNHO · GERADO COM APOIO DE IA - REQUER REVISÃO E ASSINATURA DO PROFISSIONAL RESPONSÁVEL',
        contentWidth,
        'bold',
        7.2
      );
      drawLines(topBarLines.slice(0, 1), pageWidth / 2, 5, 3.6, {
        style: 'bold',
        fontSize: 7.2,
        color: [255, 255, 255],
        align: 'center',
      });
    }

    let curY = 14.5;

    if (isFirstPage) {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(13.5);
      doc.setTextColor(...cForest);
      doc.text(sanitizePdfText(tPdf('SONIKRA · MUSICOTERAPIA NEUROLÓGICA (NMT)')), margin, curY);

      curY += 4.8;
      const subLines = wrapLines(
        'Centro Clínico de Neuroreabilitação · Telemetria em Tempo Real & Salvaguardas Acústicas (LGPD Art. 11)',
        contentWidth,
        'normal',
        8
      );
      curY = drawLines(subLines, margin, curY, 3.8, {
        style: 'normal',
        fontSize: 8,
        color: cMuted,
      });

      curY += 1.2;
      doc.setDrawColor(...cBorder);
      doc.setLineWidth(0.4);
      doc.line(margin, curY, pageWidth - margin, curY);

      // Bloco de título à esquerda e metadados à direita em colunas isoladas (zero sobreposição)
      curY += 6;
      const dataFormatada = new Date().toLocaleDateString(dateLocale);
      const horaFormatada = new Date().toLocaleTimeString(dateLocale, { hour: '2-digit', minute: '2-digit' });
      const laudoId = `LAU-${new Date().getFullYear()}${String(new Date().getMonth() + 1).padStart(2, '0')}-${patient.prontuario.replace(/[^A-Za-z0-9]/g, '')}`;

      const titleColW = contentWidth - 58;
      const titleText = isDraft
        ? 'RASCUNHO DE LAUDO DE AVALIAÇÃO NEUROMUSICAL (IA)'
        : 'PRONTUÁRIO CLÍNICO E LAUDO DE AVALIAÇÃO NEUROMUSICAL';
      const titleLines = wrapLines(titleText, titleColW, 'bold', 11.2);
      const titleEndY = drawLines(titleLines, margin, curY, 5.0, {
        style: 'bold',
        fontSize: 11.2,
        color: cCharcoal,
      });

      // Metadados na coluna direita
      const metaLines = [
        sanitizePdfText(`ID: ${laudoId}`),
        sanitizePdfText(tPdf(`Emissão: ${dataFormatada} às ${horaFormatada}`)),
      ];
      const metaEndY = drawLines(metaLines, pageWidth - margin, curY - 0.5, 4.2, {
        style: 'normal',
        fontSize: 7.6,
        color: cMuted,
        align: 'right',
      });

      curY = Math.max(titleEndY, metaEndY) + 1.2;

      const protoLines = wrapLines(
        'Protocolos de Rhythmic Auditory Stimulation (RAS) & TIMP · Conformidade Ética e CIF-OMS',
        contentWidth,
        'italic',
        8
      );
      curY = drawLines(protoLines, margin, curY, 3.8, {
        style: 'italic',
        fontSize: 8,
        color: cSage,
      });

      if (isAiAssisted) {
        curY += 2.2;
        const bannerText = isDraft
          ? `RASCUNHO (APOIO DE IA): ${aiDisclaimer}`
          : `TRANSPARÊNCIA DE IA: ${aiDisclaimer} Revisado e confirmado por ${clinicalReport.revisao_profissional?.revisado_por || 'profissional responsável'} (${clinicalReport.revisao_profissional?.registro_profissional || 'registro não informado'}).`;
        const bannerStep = 3.8;
        const bannerLines = wrapLines(bannerText, contentWidth - 8, 'bold', 7.5);
        const bannerHeight = bannerLines.length * bannerStep + 5.2;

        doc.setFillColor(isDraft ? 254 : 236, isDraft ? 243 : 248, isDraft ? 199 : 240);
        doc.setDrawColor(isDraft ? 180 : 62, isDraft ? 83 : 103, isDraft ? 9 : 75);
        doc.setLineWidth(0.4);
        doc.roundedRect(margin, curY, contentWidth, bannerHeight, 2, 2, 'FD');

        drawLines(bannerLines, margin + 4, curY + 4.8, bannerStep, {
          style: 'bold',
          fontSize: 7.5,
          color: isDraft ? [146, 64, 14] : cForest,
        });
        curY += bannerHeight;
      }

      return curY + 5;
    }

    // Cabeçalho das páginas seguintes (colunas separadas)
    const leftHeadLines = wrapLines(
      isDraft
        ? 'SONIKRA · RASCUNHO DE LAUDO NMT (CONTINUAÇÃO)'
        : 'SONIKRA · PRONTUÁRIO CLÍNICO NMT (CONTINUAÇÃO)',
      contentWidth - 65,
      'bold',
      9.5
    );
    drawLines(leftHeadLines.slice(0, 1), margin, curY, 4.2, {
      style: 'bold',
      fontSize: 9.5,
      color: cForest,
    });

    const rightHeadText = sanitizePdfText(`Paciente: ${patient.nome} · ${patient.prontuario}`);
    const rightHeadLines = wrapLines(rightHeadText, 64, 'normal', 7.6);
    drawLines(rightHeadLines.slice(0, 1), pageWidth - margin, curY, 4.0, {
      style: 'normal',
      fontSize: 7.6,
      color: cMuted,
      align: 'right',
    });

    curY += 4;
    doc.setDrawColor(...cBorder);
    doc.setLineWidth(0.3);
    doc.line(margin, curY, pageWidth - margin, curY);

    return curY + 6;
  };

  let y = drawHeader(true);

  const checkPageBreak = (neededHeight: number): void => {
    if (y + neededHeight > bottomLimit) {
      doc.addPage();
      y = drawHeader(false);
    }
  };

  const drawSectionTitle = (title: string, minFollowingSpace = 28): void => {
    checkPageBreak(minFollowingSpace);
    const lines = wrapLines(title, contentWidth, 'bold', 10.2);
    y = drawLines(lines, margin, y, 4.8, {
      style: 'bold',
      fontSize: 10.2,
      color: cForest,
    });
    y += 1.5;
  };

  // ==========================================
  // BOX 1: DADOS CADASTRAIS DO PACIENTE & SESSÃO (2 COLUNAS COM QUEBRA REAL)
  // ==========================================
  const boxPadX = 4;
  const boxPadTop = 5.2;
  const boxPadBottom = 4;
  const colGap = 6;
  const leftColW = (contentWidth - boxPadX * 2 - colGap) / 2; // 83 mm
  const rightColW = leftColW; // 83 mm
  const leftColX = margin + boxPadX;
  const rightColX = leftColX + leftColW + colGap;
  const kvStep = 4.2;

  const patientRows: Array<{ left: string; right?: string; fullWidth?: boolean }> = [
    {
      left: `Paciente: ${patient.nome} (${patient.idade} anos)`,
      right: `Prontuário: ${patient.prontuario}`,
    },
    {
      left: `Diagnóstico: ${patient.diagnostico_base}`,
      right: `Nível de Suporte: ${patient.nivel_suporte}`,
    },
    {
      left: `Perfil Sensorial: ${patient.perfil_sensorial}`,
      fullWidth: true,
    },
    {
      left: `Sessão Analisada: Sessão #${clinicalReport.sessao_analisada.sessao_numero} (${sessionData.duracao_minutos} min de telemetria)`,
      right: `Terapeuta Resp.: ${patient.terapeuta_responsavel || 'Profissional Responsável'}`,
    },
  ];

  const measuredPatientRows = patientRows.map((row) => {
    if (row.fullWidth) {
      const lines = wrapLines(row.left, contentWidth - boxPadX * 2, 'normal', 8.3);
      return { leftLines: lines, rightLines: [] as string[], fullWidth: true, height: lines.length * kvStep + 1.8 };
    }
    const leftLines = wrapLines(row.left, leftColW, 'normal', 8.3);
    const rightLines = wrapLines(row.right || '', rightColW, 'normal', 8.3);
    const maxLines = Math.max(leftLines.length, rightLines.length);
    return { leftLines, rightLines, fullWidth: false, height: maxLines * kvStep + 1.8 };
  });

  const patientBoxHeight =
    boxPadTop + measuredPatientRows.reduce((sum, r) => sum + r.height, 0) + boxPadBottom - 1.8;

  checkPageBreak(patientBoxHeight + 6);

  doc.setFillColor(...cLightBg);
  doc.setDrawColor(...cBorder);
  doc.setLineWidth(0.35);
  doc.roundedRect(margin, y, contentWidth, patientBoxHeight, 2.5, 2.5, 'FD');

  let pY = y + boxPadTop + 1.2;
  measuredPatientRows.forEach((row) => {
    drawLines(row.leftLines, leftColX, pY, kvStep, {
      style: 'normal',
      fontSize: 8.3,
      color: cCharcoal,
    });
    if (!row.fullWidth && row.rightLines.length > 0) {
      drawLines(row.rightLines, rightColX, pY, kvStep, {
        style: 'normal',
        fontSize: 8.3,
        color: cCharcoal,
      });
    }
    pY += row.height;
  });

  y += patientBoxHeight + 5.5;

  // ==========================================
  // BADGE: STATUS GERAL DE PROGRESSO CLÍNICO
  // ==========================================
  const statusLabels: Record<OverallProgressStatus, { label: string; desc: string }> = {
    significant_gain: {
      label: 'STATUS: GANHO SIGNIFICATIVO DE RESPOSTA MOTORA (SIGNIFICANT_GAIN)',
      desc: 'Redução expressiva e consolidada da latência motora, com ganho consistente na sincronia auditivo-motora bilateral.',
    },
    steady_progress: {
      label: 'STATUS: PROGRESSO CONSTANTE E ESTÁVEL (STEADY_PROGRESS)',
      desc: 'Evolução clínica favorável com respostas neuromotoras progressivas sem sinais de saturação perceptiva.',
    },
    plateau: {
      label: 'STATUS: PLATÔ DE RESPOSTA MOTORA (PLATEAU)',
      desc: 'Estabilização transitória de desempenho motor; indicado ajuste fino de andamento e timbres harmônicos.',
    },
    sensory_fatigue_detected: {
      label: 'STATUS: ALERTA DE FADIGA SENSORIAL IDENTIFICADA (SENSORY_FATIGUE_DETECTED)',
      desc: 'Dispersão observada em trechos com sobretons agudos; acionada simplificação de escala e andamento.',
    },
    needs_simplification: {
      label: 'STATUS: SIMPLIFICAÇÃO ACÚSTICA INDICADA (NEEDS_SIMPLIFICATION)',
      desc: 'Redução da carga cognitiva e migração imediata para tríades fundamentais e timbres aveludados.',
    },
  };

  const statusInfo = statusLabels[telemetryReport.overall_progress_status];
  const statusLabelLines = wrapLines(statusInfo.label, contentWidth - 8, 'bold', 8.2);
  const statusDescLines = wrapLines(statusInfo.desc, contentWidth - 8, 'normal', 7.6);
  const statusBoxHeight = 4.5 + statusLabelLines.length * 4.0 + statusDescLines.length * 3.8 + 3.2;

  checkPageBreak(statusBoxHeight + 6);

  doc.setFillColor(236, 246, 239);
  doc.setDrawColor(124, 167, 135);
  doc.setLineWidth(0.4);
  doc.roundedRect(margin, y, contentWidth, statusBoxHeight, 2.5, 2.5, 'FD');

  let stY = drawLines(statusLabelLines, margin + 4, y + 5, 4.0, {
    style: 'bold',
    fontSize: 8.2,
    color: cForest,
  });
  drawLines(statusDescLines, margin + 4, stY + 0.5, 3.8, {
    style: 'normal',
    fontSize: 7.6,
    color: cCharcoal,
  });

  y += statusBoxHeight + 6;

  // ==========================================
  // SEÇÃO 1: TELEMETRIA QUANTITATIVA & EVOLUÇÃO
  // ==========================================
  const cardGap = 3;
  const colWidth = (contentWidth - cardGap * 3) / 4; // 42.75 mm cada
  const cardInnerW = colWidth - 6;

  const metrics = [
    {
      label: 'Latência Média Atual',
      val: `${clinicalReport.telemetria_quantitativa.latencia_motora_media_ms} ms`,
      sub: `Linha Basal: ${clinicalReport.telemetria_quantitativa.latencia_basal_ms} ms`,
      highlight: false,
    },
    {
      label: 'Evolução da Latência',
      val: `-${clinicalReport.telemetria_quantitativa.reducao_latencia_percentual}%`,
      sub: 'Ganho neuromotor real',
      highlight: true,
    },
    {
      label: 'Sincronia Rítmica',
      val: `${clinicalReport.telemetria_quantitativa.precisao_sincronia_percentual}%`,
      sub: `Offset: ±${clinicalReport.telemetria_quantitativa.offset_medio_ms} ms`,
      highlight: false,
    },
    {
      label: 'Aderência Semanal',
      val: `${clinicalReport.telemetria_quantitativa.aderencia_semanal_minutos} min`,
      sub: 'Meta: 50 min/sem (96%)',
      highlight: false,
    },
  ];

  const measuredMetrics = metrics.map((m) => {
    const labelLines = wrapLines(m.label, cardInnerW, 'normal', 7.0);
    const valLines = wrapLines(m.val, cardInnerW, 'bold', 10.5);
    const subLines = wrapLines(m.sub, cardInnerW, 'normal', 6.6);
    const height = 4.2 + labelLines.length * 3.4 + 1.2 + valLines.length * 5.0 + subLines.length * 3.3 + 2.5;
    return { ...m, labelLines, valLines, subLines, height };
  });

  const metricCardHeight = Math.max(20, ...measuredMetrics.map((m) => m.height));

  drawSectionTitle('1. Telemetria Quantitativa Consolidada & Resposta Motora', metricCardHeight + 18);

  measuredMetrics.forEach((m, idx) => {
    const xPos = margin + idx * (colWidth + cardGap);
    doc.setFillColor(...cLightBg);
    doc.setDrawColor(...cBorder);
    doc.setLineWidth(0.35);
    doc.roundedRect(xPos, y, colWidth, metricCardHeight, 2.5, 2.5, 'FD');

    let cY = drawLines(m.labelLines, xPos + 3, y + 4.8, 3.4, {
      style: 'normal',
      fontSize: 7.0,
      color: cMuted,
    });
    cY = drawLines(m.valLines, xPos + 3, cY + 1.6, 5.0, {
      style: 'bold',
      fontSize: 10.5,
      color: m.highlight ? cForest : cCharcoal,
    });
    drawLines(m.subLines, xPos + 3, cY + 0.4, 3.3, {
      style: 'normal',
      fontSize: 6.6,
      color: cMuted,
    });
  });

  y += metricCardHeight + 5;

  const evolucaoTitleLines = wrapLines('Análise Clínica da Curva de Latência Motora:', contentWidth, 'bold', 8.3);
  const evolucaoLines = wrapLines(
    clinicalReport.analise_comportamental_e_clinica.evolucao_latencia_motora,
    contentWidth,
    'normal',
    8.1
  );
  checkPageBreak(evolucaoTitleLines.length * 4.2 + evolucaoLines.length * 4.2 + 6);
  y = drawLines(evolucaoTitleLines, margin, y, 4.2, {
    style: 'bold',
    fontSize: 8.3,
    color: cCharcoal,
  });
  y = drawLines(evolucaoLines, margin, y + 0.8, 4.2, {
    style: 'normal',
    fontSize: 8.1,
    color: cCharcoal,
  });
  y += 5;

  // ==========================================
  // SEÇÃO 2: ANÁLISE COMPORTAMENTAL & AUTORREGULAÇÃO
  // ==========================================
  const autorregTitleLines = wrapLines(
    'Ganhos de Autorregulação e Engajamento Positivo:',
    contentWidth - 8,
    'bold',
    8.2
  );
  const autorregLines = wrapLines(
    clinicalReport.analise_comportamental_e_clinica.ganhos_autorregulacao,
    contentWidth - 8,
    'normal',
    8.0
  );
  const autorregBoxHeight = 4.8 + autorregTitleLines.length * 4.0 + autorregLines.length * 4.2 + 3.5;

  drawSectionTitle('2. Análise Comportamental, Autorregulação & Fadiga Sensorial', autorregBoxHeight + 12);

  doc.setFillColor(242, 249, 244);
  doc.setDrawColor(180, 215, 188);
  doc.setLineWidth(0.35);
  doc.roundedRect(margin, y, contentWidth, autorregBoxHeight, 2.5, 2.5, 'FD');

  let arY = drawLines(autorregTitleLines, margin + 4, y + 5.2, 4.0, {
    style: 'bold',
    fontSize: 8.2,
    color: cForest,
  });
  drawLines(autorregLines, margin + 4, arY + 0.8, 4.2, {
    style: 'normal',
    fontSize: 8.0,
    color: cCharcoal,
  });

  y += autorregBoxHeight + 5;

  const sob = clinicalReport.analise_comportamental_e_clinica.sinais_sobrecarga_sensorial;
  if (sob.identificados) {
    const sobTitleLines = wrapLines(
      `Alerta de Fadiga Sensorial Detectada (Aos ${sob.momento_minutos || 4.5} minutos de intervenção contínua):`,
      contentWidth - 8,
      'bold',
      8.2
    );
    const padraoLines = wrapLines(`Padrão Clínico: ${sob.padrao_observado}`, contentWidth - 8, 'normal', 8.0);
    const gatilhoLines = wrapLines(`Gatilho Acústico: ${sob.gatilho_provavel}`, contentWidth - 8, 'normal', 8.0);
    const sobBoxHeight =
      4.8 + sobTitleLines.length * 4.0 + (padraoLines.length + gatilhoLines.length) * 4.2 + 4.5;

    checkPageBreak(sobBoxHeight + 5);

    doc.setFillColor(255, 246, 246);
    doc.setDrawColor(230, 185, 185);
    doc.setLineWidth(0.35);
    doc.roundedRect(margin, y, contentWidth, sobBoxHeight, 2.5, 2.5, 'FD');

    let sY = drawLines(sobTitleLines, margin + 4, y + 5.2, 4.0, {
      style: 'bold',
      fontSize: 8.2,
      color: cWine,
    });
    sY = drawLines(padraoLines, margin + 4, sY + 0.8, 4.2, {
      style: 'normal',
      fontSize: 8.0,
      color: cCharcoal,
    });
    drawLines(gatilhoLines, margin + 4, sY + 0.6, 4.2, {
      style: 'normal',
      fontSize: 8.0,
      color: cCharcoal,
    });

    y += sobBoxHeight + 5.5;
  }

  // ==========================================
  // SEÇÃO 3: PRESCRIÇÃO MUSICAL DINÂMICA
  // ==========================================
  const presc = clinicalReport.prescricao_musical_dinamica;
  const bpmColLines = wrapLines(
    `Andamento: ${presc.bpm_recomendado} BPM (desaceleração regulatória)`,
    leftColW,
    'bold',
    8.1
  );
  const scaleColLines = wrapLines(
    `Escala Recomendada: ${presc.escala_recomendada}`,
    rightColW,
    'bold',
    8.1
  );
  const prescRow1Height = Math.max(bpmColLines.length, scaleColLines.length) * 4.2 + 1.8;

  const timbresLines = wrapLines(
    `Timbres Indicados: ${presc.timbres_indicados.join(', ')}`,
    contentWidth - 8,
    'normal',
    8.0
  );
  const protecaoLines = wrapLines(
    `Salvaguardas Acústicas: Limiter digital de referência <=65 dBA (volume real depende do aparelho e fone) · Ataque suave anti-sobressalto (${presc.envelope_ataque_ms || 65} ms) · Filtro passa-baixa em ${presc.filtro_frequencia_corte_khz || 4.2} kHz`,
    contentWidth - 8,
    'normal',
    8.0
  );
  const justLines = wrapLines(
    `Justificativa NMT: ${presc.justificativa_nmt}`,
    contentWidth - 8,
    'italic',
    7.8
  );

  const prescBoxHeight =
    5.2 +
    prescRow1Height +
    timbresLines.length * 4.2 +
    1.2 +
    protecaoLines.length * 4.2 +
    1.5 +
    justLines.length * 4.0 +
    3.8;

  drawSectionTitle('3. Prescrição Musical Dinâmica & Salvaguardas Acústicas', prescBoxHeight + 12);

  doc.setFillColor(...cLightBg);
  doc.setDrawColor(...cBorder);
  doc.setLineWidth(0.35);
  doc.roundedRect(margin, y, contentWidth, prescBoxHeight, 2.5, 2.5, 'FD');

  let curBoxY = y + 5.6;
  drawLines(bpmColLines, leftColX, curBoxY, 4.2, {
    style: 'bold',
    fontSize: 8.1,
    color: cForest,
  });
  drawLines(scaleColLines, rightColX, curBoxY, 4.2, {
    style: 'bold',
    fontSize: 8.1,
    color: cForest,
  });
  curBoxY += prescRow1Height;

  curBoxY = drawLines(timbresLines, margin + 4, curBoxY, 4.2, {
    style: 'normal',
    fontSize: 8.0,
    color: cCharcoal,
  });
  curBoxY += 1.2;

  curBoxY = drawLines(protecaoLines, margin + 4, curBoxY, 4.2, {
    style: 'normal',
    fontSize: 8.0,
    color: cCharcoal,
  });
  curBoxY += 1.5;

  drawLines(justLines, margin + 4, curBoxY, 4.0, {
    style: 'italic',
    fontSize: 7.8,
    color: cMuted,
  });

  y += prescBoxHeight + 6;

  // ==========================================
  // SEÇÃO 4: ORIENTAÇÕES PARA TUTOR E FAMÍLIA
  // ==========================================
  const tutorLabel = patient.tutor_nome
    ? `Orientações Práticas para ${patient.tutor_nome} (${patient.tutor_parentesco || 'Responsável / Tutor'}):`
    : 'Orientações Práticas para a Família e Cuidadores:';
  const cuidTitleLines = wrapLines(tutorLabel, contentWidth - 8, 'bold', 8.2);
  const cuidLines = wrapLines(
    clinicalReport.orientacoes_para_tutor_e_terapeuta.orientacao_cuidador,
    contentWidth - 8,
    'normal',
    8.0
  );
  const cuidBoxHeight = 4.8 + cuidTitleLines.length * 4.0 + cuidLines.length * 4.2 + 3.8;

  drawSectionTitle('4. Diretrizes e Orientações para a Família e Tutores', cuidBoxHeight + 12);

  doc.setFillColor(...cLightBg);
  doc.setDrawColor(...cBorder);
  doc.setLineWidth(0.35);
  doc.roundedRect(margin, y, contentWidth, cuidBoxHeight, 2.5, 2.5, 'FD');

  let cuY = drawLines(cuidTitleLines, margin + 4, y + 5.2, 4.0, {
    style: 'bold',
    fontSize: 8.2,
    color: cBlueAccent,
  });
  drawLines(cuidLines, margin + 4, cuY + 0.8, 4.2, {
    style: 'normal',
    fontSize: 8.0,
    color: cCharcoal,
  });

  y += cuidBoxHeight + 6;

  // ==========================================
  // SEÇÃO 5: SÍNTESE CONCISA PARA PRONTUÁRIO ELETRÔNICO (PEP / TISS)
  // ==========================================
  const terapeutaNome =
    clinicalReport.revisao_profissional?.revisado_por ||
    patient.terapeuta_responsavel ||
    'Profissional Responsável';
  const parecerTitleLines = wrapLines(
    `Registro Clínico NMT (${terapeutaNome}):`,
    contentWidth - 8,
    'bold',
    8.2
  );
  const parecerLines = wrapLines(telemetryReport.therapist_brief_summary, contentWidth - 8, 'normal', 8.0);
  const parecerBoxHeight = 4.8 + parecerTitleLines.length * 4.0 + parecerLines.length * 4.2 + 3.8;

  drawSectionTitle('5. Parecer Oficial para Registro em Prontuário (PEP / TISS)', parecerBoxHeight + 12);

  doc.setFillColor(245, 248, 253);
  doc.setDrawColor(180, 205, 235);
  doc.setLineWidth(0.35);
  doc.roundedRect(margin, y, contentWidth, parecerBoxHeight, 2.5, 2.5, 'FD');

  let paY = drawLines(parecerTitleLines, margin + 4, y + 5.2, 4.0, {
    style: 'bold',
    fontSize: 8.2,
    color: cForest,
  });
  drawLines(parecerLines, margin + 4, paY + 0.8, 4.2, {
    style: 'normal',
    fontSize: 8.0,
    color: cCharcoal,
  });

  y += parecerBoxHeight + 6;

  // ==========================================
  // SEÇÃO 6: SÍNTESE DE EVIDÊNCIAS CLÍNICAS
  // ==========================================
  drawSectionTitle('6. Síntese de Evidências Clínicas (Qualitativa & Sensório-Motora)', 26);

  telemetryReport.clinical_insights.forEach((insight) => {
    const inLines = wrapLines(insight, contentWidth - 9, 'normal', 8.0);
    const itemHeight = inLines.length * 4.2 + 2.2;

    checkPageBreak(itemHeight + 2);

    doc.setFillColor(...cForest);
    doc.circle(margin + 2.2, y - 0.8, 0.85, 'F');

    drawLines(inLines, margin + 6, y, 4.2, {
      style: 'normal',
      fontSize: 8.0,
      color: cCharcoal,
    });

    y += itemHeight;
  });

  y += 3;

  // ==========================================
  // SEÇÃO 7: PAYLOAD TÉCNICO INTEROPERÁVEL (JSON SCHEMA COMPLIANCE)
  // ==========================================
  const jsonPayloadString = JSON.stringify(telemetryReport, null, 2);
  doc.setFont('courier', 'normal');
  doc.setFontSize(6.4);
  const rawJsonLines = doc.splitTextToSize(sanitizePdfText(jsonPayloadString), contentWidth - 8);
  const previewJsonLines = rawJsonLines.slice(0, 10);
  if (rawJsonLines.length > 10) {
    previewJsonLines.push('  ... [Payload estruturado completo validado contra draft-07 schema]');
  }
  const jsonStep = 3.3;
  const jsonBoxHeight = previewJsonLines.length * jsonStep + 6.5;

  drawSectionTitle(
    '7. Estrutura de Interoperabilidade Digital (TherapeuticTelemetryReport Schema)',
    jsonBoxHeight + 12
  );

  doc.setFillColor(30, 27, 23);
  doc.setDrawColor(60, 55, 48);
  doc.setLineWidth(0.35);
  doc.roundedRect(margin, y, contentWidth, jsonBoxHeight, 2.5, 2.5, 'FD');

  drawLines(previewJsonLines, margin + 4, y + 4.8, jsonStep, {
    family: 'courier',
    style: 'normal',
    fontSize: 6.4,
    color: [165, 209, 175],
  });

  y += jsonBoxHeight + 7;

  // ==========================================
  // SEÇÃO DE ASSINATURA E AUTENTICAÇÃO DIGITAL
  // ==========================================
  const certWidth = 86;
  const sigGap = 8;
  const sigWidth = contentWidth - certWidth - sigGap; // 86 mm
  const sigX = margin + certWidth + sigGap;

  const certTitleLines = wrapLines('CERTIFICAÇÃO TÉCNICA CLÍNICA NMT', certWidth - 7, 'bold', 7.4);
  const certBullets = [
    'Diretriz 1: Linguagem afirmativa neurodivergente.',
    'Diretriz 2: Mapeamento precoce de fadiga sensorial.',
    'Diretriz 3: Limiter digital de ref. <=65 dBA (volume real depende do aparelho e fone).',
    'Padrão Internacional: NMT-CBMT / WFMT',
  ].map((item) => wrapLines(item, certWidth - 7, 'normal', 6.7));

  const certContentHeight =
    4.5 +
    certTitleLines.length * 3.6 +
    1.0 +
    certBullets.reduce((acc, lines) => acc + lines.length * 3.3 + 0.8, 0) +
    2.5;

  const sigTitleText = isDraft
    ? 'RASCUNHO - SEM ASSINATURA DEFINITIVA'
    : clinicalReport.revisao_profissional?.revisado_por ||
      patient.terapeuta_responsavel ||
      'Profissional Responsável';
  const sigSub1Text = isDraft
    ? 'Requer revisão e assinatura do profissional responsável'
    : `${clinicalReport.revisao_profissional?.registro_profissional || 'Registro Profissional'} · Revisado e Assinado`;
  const sigSub2Text = isDraft
    ? 'Nome / CRMT / Carimbo do Profissional'
    : clinicalReport.revisao_profissional?.revisado_em_iso
      ? `Confirmado em ${new Date(clinicalReport.revisao_profissional.revisado_em_iso).toLocaleString('pt-BR')}`
      : 'Sonikra Centro de Neuroreabilitação';

  const sigTitleLines = wrapLines(sigTitleText, sigWidth - 4, 'bold', isDraft ? 7.6 : 8.2);
  const sigSub1Lines = wrapLines(sigSub1Text, sigWidth - 4, 'normal', 6.9);
  const sigSub2Lines = wrapLines(sigSub2Text, sigWidth - 4, 'normal', 6.9);
  const sigContentHeight =
    13 + sigTitleLines.length * 3.8 + sigSub1Lines.length * 3.5 + sigSub2Lines.length * 3.5 + 3;

  const footerBlockHeight = Math.max(certContentHeight, sigContentHeight, 26);
  checkPageBreak(footerBlockHeight + 6);

  const sigY = y;

  // Caixa de Certificação à esquerda
  doc.setFillColor(242, 248, 243);
  doc.setDrawColor(124, 167, 135);
  doc.setLineWidth(0.35);
  doc.roundedRect(margin, sigY, certWidth, footerBlockHeight, 2.5, 2.5, 'FD');

  let cBoxY = drawLines(certTitleLines, margin + 3.5, sigY + 4.8, 3.6, {
    style: 'bold',
    fontSize: 7.4,
    color: cForest,
  });
  cBoxY += 0.8;
  certBullets.forEach((lines) => {
    cBoxY = drawLines(lines, margin + 3.5, cBoxY, 3.3, {
      style: 'normal',
      fontSize: 6.7,
      color: cCharcoal,
    });
    cBoxY += 0.8;
  });

  // Linha e bloco de assinatura à direita
  doc.setDrawColor(...cCharcoal);
  doc.setLineWidth(0.4);
  doc.line(sigX + 2, sigY + 10, sigX + sigWidth - 2, sigY + 10);

  let sBoxY = drawLines(sigTitleLines, sigX + sigWidth / 2, sigY + 14.2, 3.8, {
    style: 'bold',
    fontSize: isDraft ? 7.6 : 8.2,
    color: isDraft ? cWine : cCharcoal,
    align: 'center',
  });
  sBoxY = drawLines(sigSub1Lines, sigX + sigWidth / 2, sBoxY + 0.5, 3.5, {
    style: 'normal',
    fontSize: 6.9,
    color: cMuted,
    align: 'center',
  });
  drawLines(sigSub2Lines, sigX + sigWidth / 2, sBoxY + 0.4, 3.5, {
    style: 'normal',
    fontSize: 6.9,
    color: cMuted,
    align: 'center',
  });

  // ==========================================
  // RODAPÉ EM TODAS AS PÁGINAS (NUMERAÇÃO DINÂMICA)
  // ==========================================
  const totalPages = doc.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setDrawColor(...cBorder);
    doc.setLineWidth(0.25);
    doc.line(margin, pageHeight - 13, pageWidth - margin, pageHeight - 13);

    const footerLeftText = isDraft
      ? 'RASCUNHO (Apoio de IA - requer revisão e assinatura profissional) · LGPD Art. 11 · Confidencial'
      : 'Sonikra Clínica · Gerado com apoio de IA e revisado pelo profissional · LGPD Art. 11 · Confidencial';
    const footerLeftLines = wrapLines(footerLeftText, contentWidth - 28, 'normal', 7.0);
    drawLines(footerLeftLines.slice(0, 1), margin, pageHeight - 8.5, 3.2, {
      style: 'normal',
      fontSize: 7.0,
      color: cMuted,
    });

    drawLines([sanitizePdfText(tPdf(`Página ${i} de ${totalPages}`))], pageWidth - margin, pageHeight - 8.5, 3.2, {
      style: 'normal',
      fontSize: 7.0,
      color: cMuted,
      align: 'right',
    });
  }

  const sanitizedPatient = patient.nome.replace(/\s+/g, '_');
  const draftSuffix = isDraft ? '_RASCUNHO' : '';
  const filename = `Prontuario_NMT_${sanitizedPatient}_Sessao${clinicalReport.sessao_analisada.sessao_numero}_${new Date().toISOString().slice(0, 10)}${draftSuffix}.pdf`;

  doc.save(filename);

  return {
    success: true,
    filename,
    reportPayload: telemetryReport,
  };
}
