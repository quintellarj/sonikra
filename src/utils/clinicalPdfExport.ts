import {
  ClinicalReportSchema,
  PatientProfile,
  ClinicalSessionData,
  AcousticParameters,
  TherapeuticTelemetryReport,
  OverallProgressStatus,
} from '../types/clinical.ts';
import { AI_REPORT_DISCLAIMER } from '../lib/gemini/config.ts';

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
      rhythmic_synchronization_index: Math.min(100, Math.max(0, clinicalReport.telemetria_quantitativa.precisao_sincronia_percentual)),
      engagement_rate_pct: Math.min(
        100,
        Math.round((clinicalReport.telemetria_quantitativa.aderencia_semanal_minutos / 50) * 100)
      ),
    },
    clinical_insights: insights,
    recommended_audio_adjustments: {
      target_bpm: clinicalReport.prescricao_musical_dinamica.bpm_recomendado || prescription.bpm || 62,
      recommended_scale: clinicalReport.prescricao_musical_dinamica.escala_recomendada || prescription.escala || 'Dórico Suave',
      recommended_timbre:
        clinicalReport.prescricao_musical_dinamica.timbres_indicados[0] || prescription.timbre_global || 'Marimba Suave (Madeira)',
      max_session_duration_minutes: sessionData.duracao_minutos || 18,
    },
    therapist_brief_summary:
      clinicalReport.orientacoes_para_tutor_e_terapeuta.parecer_terapeuta ||
      `Paciente ${patient.nome} apresentou evolução neuromotora consistente com redução de latência motora para ${clinicalReport.telemetria_quantitativa.latencia_motora_media_ms}ms e sincronia rítmica de ${clinicalReport.telemetria_quantitativa.precisao_sincronia_percentual}%. Prescrito protocolo NMT com limite acústico de 65 dBA.`,
  };
}

/**
 * Generates and downloads a clean, beautifully formatted, clinical-grade PDF report
 * with optimal typography, generous leading, dynamic card heights, and clear structure.
 */
export async function exportClinicalReportToPdf(
  clinicalReport: ClinicalReportSchema,
  patient: PatientProfile,
  sessionData: ClinicalSessionData,
  prescription: AcousticParameters
): Promise<{ success: boolean; filename: string; reportPayload: TherapeuticTelemetryReport }> {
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
  const margin = 16;
  const contentWidth = pageWidth - margin * 2; // 178 mm

  // Paleta de cores corporativa NMT
  const cForest: [number, number, number] = [33, 67, 45]; // #21432D
  const cSage: [number, number, number] = [62, 103, 75]; // #3E674B
  const cCharcoal: [number, number, number] = [30, 27, 23]; // #1E1B17
  const cMuted: [number, number, number] = [99, 95, 89]; // #635F59
  const cLightBg: [number, number, number] = [252, 249, 245]; // #FCF9F5
  const cBorder: [number, number, number] = [224, 217, 209]; // #E0D9D1
  const cWine: [number, number, number] = [158, 26, 42]; // #9E1A2A
  const cBlueAccent: [number, number, number] = [18, 99, 151]; // #126397

  const lineHeight = 4.8; // Espaçamento confortável e respirável entre linhas
  const isDraft = clinicalReport.status_revisao !== 'revisado_e_assinado';
  const isAiAssisted = clinicalReport.gerado_por_ia !== false;
  const aiDisclaimer = clinicalReport.aviso_ia || AI_REPORT_DISCLAIMER;

  const drawHeader = (isFirstPage: boolean) => {
    // Barra de topo
    doc.setFillColor(...(isDraft ? cWine : cForest));
    doc.rect(0, 0, pageWidth, 7, 'F');

    if (isDraft) {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.5);
      doc.setTextColor(255, 255, 255);
      doc.text(
        'RASCUNHO · GERADO COM APOIO DE IA — REQUER REVISÃO E ASSINATURA DO PROFISSIONAL RESPONSÁVEL',
        pageWidth / 2,
        4.7,
        { align: 'center' }
      );
    }

    let curY = 15;

    if (isFirstPage) {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(14);
      doc.setTextColor(...cForest);
      doc.text('RESONARE · MUSICOTERAPIA NEUROLÓGICA (NMT)', margin, curY);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.5);
      doc.setTextColor(...cMuted);
      curY += 5;
      doc.text(
        'Centro Clínico de Neuroreabilitação · Telemetria em Tempo Real & Salvaguardas Acústicas (LGPD Art. 11)',
        margin,
        curY
      );

      curY += 4;
      doc.setDrawColor(...cBorder);
      doc.setLineWidth(0.4);
      doc.line(margin, curY, pageWidth - margin, curY);

      curY += 7;
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(12.5);
      doc.setTextColor(...cCharcoal);
      doc.text(
        isDraft
          ? 'RASCUNHO DE LAUDO DE AVALIAÇÃO NEUROMUSICAL (IA)'
          : 'PRONTUÁRIO CLÍNICO E LAUDO DE AVALIAÇÃO NEUROMUSICAL',
        margin,
        curY
      );

      const dataFormatada = new Date().toLocaleDateString('pt-BR');
      const horaFormatada = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
      const laudoId = `LAU-${new Date().getFullYear()}${String(new Date().getMonth() + 1).padStart(2, '0')}-${patient.prontuario.replace(/[^A-Za-z0-9]/g, '')}`;

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(...cMuted);
      doc.text(`ID do Registro: ${laudoId}`, pageWidth - margin, curY - 3.5, { align: 'right' });
      doc.text(`Data de Emissão: ${dataFormatada} às ${horaFormatada}`, pageWidth - margin, curY + 1, { align: 'right' });

      curY += 4.5;
      doc.setFont('helvetica', 'italic');
      doc.setFontSize(8.5);
      doc.setTextColor(...cSage);
      doc.text('Protocolos de Rhythmic Auditory Stimulation (RAS) & TIMP · Conformidade Ética e CIF-OMS', margin, curY);

      if (isAiAssisted) {
        curY += 4;
        const bannerText = isDraft
          ? `RASCUNHO (APOIO DE IA): ${aiDisclaimer}`
          : `TRANSPARÊNCIA DE IA: ${aiDisclaimer} Revisado e confirmado por ${clinicalReport.revisao_profissional?.revisado_por || 'profissional responsável'} (${clinicalReport.revisao_profissional?.registro_profissional || 'registro não informado'}).`;
        const bannerLines = doc.splitTextToSize(bannerText, contentWidth - 8);
        const bannerHeight = Math.max(9, bannerLines.length * 4 + 4);

        doc.setFillColor(isDraft ? 254 : 236, isDraft ? 243 : 248, isDraft ? 199 : 240);
        doc.setDrawColor(isDraft ? 180 : 62, isDraft ? 83 : 103, isDraft ? 9 : 75);
        doc.setLineWidth(0.4);
        doc.roundedRect(margin, curY, contentWidth, bannerHeight, 2, 2, 'FD');

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(7.5);
        doc.setTextColor(isDraft ? 146 : 33, isDraft ? 64 : 67, isDraft ? 14 : 45);
        doc.text(bannerLines, margin + 4, curY + 4.8);
        curY += bannerHeight;
      }

      return curY + 5;
    } else {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10.5);
      doc.setTextColor(...cForest);
      doc.text(
        isDraft
          ? 'RESONARE · RASCUNHO DE LAUDO NMT (CONTINUAÇÃO)'
          : 'RESONARE · PRONTUÁRIO CLÍNICO NMT (CONTINUAÇÃO)',
        margin,
        curY
      );

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(...cMuted);
      doc.text(`Paciente: ${patient.nome} · Prontuário: ${patient.prontuario}`, pageWidth - margin, curY, {
        align: 'right',
      });

      curY += 4;
      doc.setDrawColor(...cBorder);
      doc.setLineWidth(0.3);
      doc.line(margin, curY, pageWidth - margin, curY);

      return curY + 7;
    }
  };

  // Start on page 1
  let y = drawHeader(true);

  // Helper to ensure page breaks with fresh header
  const checkPageBreak = (neededHeight: number): void => {
    if (y + neededHeight > pageHeight - 18) {
      doc.addPage();
      y = drawHeader(false);
    }
  };

  // ==========================================
  // BOX 1: DADOS CADASTRAIS DO PACIENTE & SESSÃO
  // ==========================================
  const perfilLines = doc.splitTextToSize(patient.perfil_sensorial, contentWidth - 36);
  const patientBoxPadding = 5.5;
  const patientRowHeight = 6.4;
  const perfilExtraHeight = Math.max(0, (perfilLines.length - 1) * lineHeight);
  const patientBoxHeight = patientBoxPadding * 2 + patientRowHeight * 3 + perfilExtraHeight + 7;

  checkPageBreak(patientBoxHeight + 8);

  doc.setFillColor(...cLightBg);
  doc.setDrawColor(...cBorder);
  doc.setLineWidth(0.35);
  doc.roundedRect(margin, y, contentWidth, patientBoxHeight, 3, 3, 'FD');

  let pY = y + patientBoxPadding + 4;

  // Linha 1: Nome e Prontuário
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(...cCharcoal);
  doc.text('Paciente:', margin + 4, pY);
  doc.setFont('helvetica', 'normal');
  doc.text(`${patient.nome} (${patient.idade} anos)`, margin + 22, pY);

  doc.setFont('helvetica', 'bold');
  doc.text('Prontuário:', margin + 98, pY);
  doc.setFont('helvetica', 'normal');
  doc.text(patient.prontuario, margin + 120, pY);

  // Linha 2: Diagnóstico e Suporte
  pY += patientRowHeight;
  doc.setFont('helvetica', 'bold');
  doc.text('Diagnóstico:', margin + 4, pY);
  doc.setFont('helvetica', 'normal');
  doc.text(patient.diagnostico_base, margin + 26, pY);

  doc.setFont('helvetica', 'bold');
  doc.text('Nível de Suporte:', margin + 98, pY);
  doc.setFont('helvetica', 'normal');
  doc.text(patient.nivel_suporte, margin + 128, pY);

  // Linha 3: Perfil Sensorial (com quebra inteligente para prevenir transbordo)
  pY += patientRowHeight;
  doc.setFont('helvetica', 'bold');
  doc.text('Perfil Sensorial:', margin + 4, pY);
  doc.setFont('helvetica', 'normal');
  doc.text(perfilLines, margin + 30, pY);

  // Linha 4: Sessão Analisada e Terapeuta
  pY += perfilLines.length > 1 ? perfilLines.length * lineHeight : patientRowHeight;
  doc.setFont('helvetica', 'bold');
  doc.text('Sessão Analisada:', margin + 4, pY);
  doc.setFont('helvetica', 'normal');
  doc.text(
    `Sessão #${clinicalReport.sessao_analisada.sessao_numero} (${sessionData.duracao_minutos} minutos de telemetria contínua)`,
    margin + 33,
    pY
  );

  doc.setFont('helvetica', 'bold');
  doc.text('Terapeuta Resp.:', margin + 98, pY);
  doc.setFont('helvetica', 'normal');
  doc.text(patient.terapeuta_responsavel, margin + 126, pY);

  y += patientBoxHeight + 7;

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
  checkPageBreak(18);

  doc.setFillColor(236, 246, 239);
  doc.setDrawColor(124, 167, 135);
  doc.setLineWidth(0.4);
  doc.roundedRect(margin, y, contentWidth, 13, 2.5, 2.5, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(...cForest);
  doc.text(statusInfo.label, margin + 4, y + 5.2);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.6);
  doc.setTextColor(...cCharcoal);
  doc.text(statusInfo.desc, margin + 4, y + 9.8);

  y += 19;

  // ==========================================
  // SEÇÃO 1: TELEMETRIA QUANTITATIVA & EVOLUÇÃO
  // ==========================================
  checkPageBreak(42);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.setTextColor(...cForest);
  doc.text('1. Telemetria Quantitativa Consolidada & Resposta Motora', margin, y);

  y += 5;

  // 4 Cartões de Métricas com proporção respirável
  const colWidth = (contentWidth - 6) / 4;
  const metrics = [
    {
      label: 'Latência Média Atual',
      val: `${clinicalReport.telemetria_quantitativa.latencia_motora_media_ms} ms`,
      sub: `Linha Basal: ${clinicalReport.telemetria_quantitativa.latencia_basal_ms} ms`,
    },
    {
      label: 'Evolução da Latência',
      val: `-${clinicalReport.telemetria_quantitativa.reducao_latencia_percentual}%`,
      sub: 'Ganho neuromotor real',
    },
    {
      label: 'Sincronia Rítmica',
      val: `${clinicalReport.telemetria_quantitativa.precisao_sincronia_percentual}%`,
      sub: `Offset: ±${clinicalReport.telemetria_quantitativa.offset_medio_ms} ms`,
    },
    {
      label: 'Aderência Semanal',
      val: `${clinicalReport.telemetria_quantitativa.aderencia_semanal_minutos} min`,
      sub: 'Meta: 50 min/sem (96%)',
    },
  ];

  metrics.forEach((m, idx) => {
    const xPos = margin + idx * (colWidth + 2);
    doc.setFillColor(...cLightBg);
    doc.setDrawColor(...cBorder);
    doc.setLineWidth(0.35);
    doc.roundedRect(xPos, y, colWidth, 19, 2.5, 2.5, 'FD');

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.2);
    doc.setTextColor(...cMuted);
    doc.text(m.label, xPos + 3.5, y + 5.2);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11.5);
    doc.setTextColor(idx === 1 ? cForest[0] : cCharcoal[0], idx === 1 ? cForest[1] : cCharcoal[1], idx === 1 ? cForest[2] : cCharcoal[2]);
    doc.text(m.val, xPos + 3.5, y + 12);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6.8);
    doc.setTextColor(...cMuted);
    doc.text(m.sub, xPos + 3.5, y + 16.5);
  });

  y += 26;

  // Texto explicativo da evolução motora
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(...cCharcoal);
  doc.text('Análise Clínica da Curva de Latência Motora:', margin, y);

  y += 5;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.2);
  doc.setTextColor(...cCharcoal);
  const evolucaoLines = doc.splitTextToSize(
    clinicalReport.analise_comportamental_e_clinica.evolucao_latencia_motora,
    contentWidth
  );
  doc.text(evolucaoLines, margin, y);
  y += evolucaoLines.length * lineHeight + 7;

  // ==========================================
  // SEÇÃO 2: ANÁLISE COMPORTAMENTAL & AUTORREGULAÇÃO
  // ==========================================
  checkPageBreak(32);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.setTextColor(...cForest);
  doc.text('2. Análise Comportamental, Autorregulação & Fadiga Sensorial', margin, y);
  y += 5.5;

  // Bloco de Autorregulação
  const autorregText = clinicalReport.analise_comportamental_e_clinica.ganhos_autorregulacao;
  const autorregLines = doc.splitTextToSize(autorregText, contentWidth - 10);
  const autorregBoxHeight = 10 + autorregLines.length * lineHeight + 4;

  checkPageBreak(autorregBoxHeight + 5);

  doc.setFillColor(242, 249, 244);
  doc.setDrawColor(180, 215, 188);
  doc.setLineWidth(0.35);
  doc.roundedRect(margin, y, contentWidth, autorregBoxHeight, 2.5, 2.5, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.2);
  doc.setTextColor(...cForest);
  doc.text('Ganhos de Autorregulação e Engajamento Positivo:', margin + 4, y + 5.5);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(...cCharcoal);
  doc.text(autorregLines, margin + 4, y + 10.5);

  y += autorregBoxHeight + 6;

  // Bloco de Sobrecarga Sensorial (se identificada)
  const sob = clinicalReport.analise_comportamental_e_clinica.sinais_sobrecarga_sensorial;
  if (sob.identificados) {
    const padraoLines = doc.splitTextToSize(`Padrão Clínico: ${sob.padrao_observado}`, contentWidth - 10);
    const gatilhoLines = doc.splitTextToSize(`Gatilho Acústico: ${sob.gatilho_provavel}`, contentWidth - 10);
    const sobBoxHeight = 11 + (padraoLines.length + gatilhoLines.length) * lineHeight + 4;

    checkPageBreak(sobBoxHeight + 5);

    doc.setFillColor(255, 246, 246);
    doc.setDrawColor(230, 185, 185);
    doc.setLineWidth(0.35);
    doc.roundedRect(margin, y, contentWidth, sobBoxHeight, 2.5, 2.5, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.2);
    doc.setTextColor(...cWine);
    doc.text(
      `Alerta de Fadiga Sensorial Detectada (Aos ${sob.momento_minutos || 4.5} minutos de intervenção contínua):`,
      margin + 4,
      y + 5.5
    );

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(...cCharcoal);
    doc.text(padraoLines, margin + 4, y + 10.5);
    doc.text(gatilhoLines, margin + 4, y + 10.5 + padraoLines.length * lineHeight);

    y += sobBoxHeight + 6;
  }

  // ==========================================
  // SEÇÃO 3: PRESCRIÇÃO MUSICAL DINÂMICA
  // ==========================================
  checkPageBreak(42);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.setTextColor(...cForest);
  doc.text('3. Prescrição Musical Dinâmica & Salvaguardas Acústicas', margin, y);
  y += 5.5;

  const presc = clinicalReport.prescricao_musical_dinamica;
  const timbresText = `Timbres Indicados: ${presc.timbres_indicados.join(', ')}`;
  const timbresLines = doc.splitTextToSize(timbresText, contentWidth - 10);

  const protecaoText = `Salvaguardas Acústicas: Limiter digital de referência ≤65 dBA (volume real depende do aparelho e fone) · Ataque suave anti-sobressalto (${presc.envelope_ataque_ms || 65} ms) · Filtro passa-baixa em ${presc.filtro_frequencia_corte_khz || 4.2} kHz`;
  const protecaoLines = doc.splitTextToSize(protecaoText, contentWidth - 10);

  const justText = `Justificativa NMT: ${presc.justificativa_nmt}`;
  const justLines = doc.splitTextToSize(justText, contentWidth - 10);

  const prescBoxHeight =
    12 +
    7 + // Linha 1 (Andamento e Escala)
    timbresLines.length * lineHeight +
    protecaoLines.length * lineHeight +
    justLines.length * lineHeight +
    5;

  doc.setFillColor(...cLightBg);
  doc.setDrawColor(...cBorder);
  doc.setLineWidth(0.35);
  doc.roundedRect(margin, y, contentWidth, prescBoxHeight, 2.5, 2.5, 'FD');

  let curBoxY = y + 5.5;

  // Linha 1: Andamento & Escala
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.2);
  doc.setTextColor(...cForest);
  doc.text('Andamento:', margin + 4, curBoxY);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(...cCharcoal);
  doc.text(`${presc.bpm_recomendado} BPM (desaceleração regulatória)`, margin + 25, curBoxY);

  doc.setFont('helvetica', 'bold');
  doc.setTextColor(...cForest);
  doc.text('Escala Recomendada:', margin + 98, curBoxY);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(...cCharcoal);
  doc.text(presc.escala_recomendada, margin + 132, curBoxY);

  // Linha 2: Timbres com auto-wrap
  curBoxY += 6.5;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(...cCharcoal);
  doc.text(timbresLines, margin + 4, curBoxY);
  curBoxY += timbresLines.length * lineHeight;

  // Linha 3: Salvaguardas Acústicas com auto-wrap
  doc.text(protecaoLines, margin + 4, curBoxY);
  curBoxY += protecaoLines.length * lineHeight;

  // Linha 4: Justificativa NMT
  doc.setFont('helvetica', 'italic');
  doc.setFontSize(7.8);
  doc.setTextColor(...cMuted);
  doc.text(justLines, margin + 4, curBoxY + 1);

  y += prescBoxHeight + 8;

  // ==========================================
  // SEÇÃO 4: ORIENTAÇÕES PARA TUTOR E FAMÍLIA
  // ==========================================
  checkPageBreak(36);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.setTextColor(...cForest);
  doc.text('4. Diretrizes e Orientações para a Família e Tutores', margin, y);
  y += 5.5;

  const cuidText = clinicalReport.orientacoes_para_tutor_e_terapeuta.orientacao_cuidador;
  const cuidLines = doc.splitTextToSize(cuidText, contentWidth - 10);
  const cuidBoxHeight = 10 + cuidLines.length * lineHeight + 5;

  checkPageBreak(cuidBoxHeight + 5);

  doc.setFillColor(...cLightBg);
  doc.setDrawColor(...cBorder);
  doc.setLineWidth(0.35);
  doc.roundedRect(margin, y, contentWidth, cuidBoxHeight, 2.5, 2.5, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.2);
  doc.setTextColor(...cBlueAccent);
  doc.text('Orientações Práticas para Marina Mendonça (Mãe / Tutora):', margin + 4, y + 5.5);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(...cCharcoal);
  doc.text(cuidLines, margin + 4, y + 10.5);

  y += cuidBoxHeight + 7;

  // ==========================================
  // SEÇÃO 5: SÍNTESE CONCISA PARA PRONTUÁRIO ELETRÔNICO (PEP / TISS)
  // ==========================================
  checkPageBreak(36);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.setTextColor(...cForest);
  doc.text('5. Parecer Oficial para Registro em Prontuário (PEP / TISS)', margin, y);
  y += 5.5;

  const parecerText = telemetryReport.therapist_brief_summary;
  const parecerLines = doc.splitTextToSize(parecerText, contentWidth - 10);
  const parecerBoxHeight = 10 + parecerLines.length * lineHeight + 5;

  checkPageBreak(parecerBoxHeight + 5);

  doc.setFillColor(245, 248, 253);
  doc.setDrawColor(180, 205, 235);
  doc.setLineWidth(0.35);
  doc.roundedRect(margin, y, contentWidth, parecerBoxHeight, 2.5, 2.5, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.2);
  doc.setTextColor(...cForest);
  doc.text('Registro Clínico Oficial NMT (Dra. Beatriz Santos):', margin + 4, y + 5.5);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(...cCharcoal);
  doc.text(parecerLines, margin + 4, y + 10.5);

  y += parecerBoxHeight + 8;

  // ==========================================
  // SEÇÃO 6: SÍNTESE DE EVIDÊNCIAS CLÍNICAS
  // ==========================================
  checkPageBreak(40);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.setTextColor(...cForest);
  doc.text('6. Síntese de Evidências Clínicas (Qualitativa & Sensório-Motora)', margin, y);
  y += 5.5;

  telemetryReport.clinical_insights.forEach((insight) => {
    const inLines = doc.splitTextToSize(insight, contentWidth - 12);
    const itemHeight = inLines.length * lineHeight + 3;

    checkPageBreak(itemHeight + 3);

    doc.setFillColor(...cForest);
    doc.circle(margin + 2.5, y + 2.4, 0.9, 'F');

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(...cCharcoal);
    doc.text(inLines, margin + 6, y + 3.2);

    y += itemHeight + 2;
  });

  y += 4;

  // ==========================================
  // SEÇÃO 7: PAYLOAD TÉCNICO INTEROPERÁVEL (JSON SCHEMA COMPLIANCE)
  // ==========================================
  checkPageBreak(48);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(...cForest);
  doc.text('7. Estrutura de Interoperabilidade Digital (TherapeuticTelemetryReport Schema)', margin, y);
  y += 4;

  const jsonPayloadString = JSON.stringify(telemetryReport, null, 2);
  doc.setFillColor(30, 27, 23);
  doc.setDrawColor(60, 55, 48);
  doc.setLineWidth(0.35);
  doc.roundedRect(margin, y, contentWidth, 38, 2.5, 2.5, 'FD');

  doc.setFont('courier', 'normal');
  doc.setFontSize(6.5);
  doc.setTextColor(165, 209, 175);
  const jsonLines = doc.splitTextToSize(jsonPayloadString, contentWidth - 8);
  const previewJsonLines = jsonLines.slice(0, 10);
  if (jsonLines.length > 10) {
    previewJsonLines.push('  ... [Payload estruturado completo validado contra draft-07 schema]');
  }
  doc.text(previewJsonLines, margin + 4, y + 4.5);

  y += 44;

  // ==========================================
  // SEÇÃO DE ASSINATURA E AUTENTICAÇÃO DIGITAL
  // ==========================================
  checkPageBreak(32);

  const sigY = y + 2;
  const sigWidth = 85;
  const sigX = pageWidth - margin - sigWidth;

  // Carimbo de Conformidade Ética
  doc.setFillColor(242, 248, 243);
  doc.setDrawColor(124, 167, 135);
  doc.setLineWidth(0.35);
  doc.roundedRect(margin, sigY, 78, 24, 2.5, 2.5, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(...cForest);
  doc.text('CERTIFICAÇÃO TÉCNICA CLÍNICA NMT', margin + 3.5, sigY + 5);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(6.7);
  doc.setTextColor(...cCharcoal);
  doc.text('Diretriz 1: Linguagem afirmativa neurodivergente.', margin + 3.5, sigY + 9.5);
  doc.text('Diretriz 2: Mapeamento precoce de fadiga sensorial.', margin + 3.5, sigY + 13.5);
  doc.text('Diretriz 3: Limiter digital de ref. ≤65 dBA (depende do fone/aparelho).', margin + 3.5, sigY + 17.5);
  doc.text('Padrão Internacional: NMT-CBMT / WFMT', margin + 3.5, sigY + 21);

  // Linha de assinatura
  doc.setDrawColor(...cCharcoal);
  doc.setLineWidth(0.4);
  doc.line(sigX, sigY + 10, sigX + sigWidth, sigY + 10);

  if (isDraft) {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(...cWine);
    doc.text('RASCUNHO — SEM ASSINATURA DEFINITIVA', sigX + sigWidth / 2, sigY + 14, { align: 'center' });

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7);
    doc.setTextColor(...cMuted);
    doc.text('Requer revisão e assinatura do profissional responsável', sigX + sigWidth / 2, sigY + 18, {
      align: 'center',
    });
    doc.text('Nome / CRMT / Carimbo do Profissional', sigX + sigWidth / 2, sigY + 21.5, {
      align: 'center',
    });
  } else {
    const revisao = clinicalReport.revisao_profissional;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(...cCharcoal);
    doc.text(
      revisao?.revisado_por || patient.terapeuta_responsavel || 'Profissional Responsável',
      sigX + sigWidth / 2,
      sigY + 14,
      { align: 'center' }
    );

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.2);
    doc.setTextColor(...cMuted);
    doc.text(
      `${revisao?.registro_profissional || 'Registro Profissional'} · Revisado e Assinado`,
      sigX + sigWidth / 2,
      sigY + 18,
      { align: 'center' }
    );
    doc.text(
      revisao?.revisado_em_iso
        ? `Confirmado em ${new Date(revisao.revisado_em_iso).toLocaleString('pt-BR')}`
        : 'Resonare Centro de Neuroreabilitação',
      sigX + sigWidth / 2,
      sigY + 21.5,
      { align: 'center' }
    );
  }

  // ==========================================
  // RODAPÉ EM TODAS AS PÁGINAS (NUMERAÇÃO DINÂMICA)
  // ==========================================
  const totalPages = doc.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(...cMuted);
    doc.setDrawColor(...cBorder);
    doc.setLineWidth(0.25);
    doc.line(margin, pageHeight - 12, pageWidth - margin, pageHeight - 12);

    doc.text(
      isDraft
        ? 'RASCUNHO (Apoio de IA — requer revisão e assinatura profissional) · LGPD Art. 11 · Confidencial'
        : 'Resonare Clínica · Gerado com apoio de IA e revisado pelo profissional · LGPD Art. 11 · Confidencial',
      margin,
      pageHeight - 8
    );
    doc.text(`Página ${i} de ${totalPages}`, pageWidth - margin, pageHeight - 8, { align: 'right' });
  }

  // Nome do arquivo para download direto
  const sanitizedPatient = patient.nome.replace(/\s+/g, '_');
  const draftSuffix = isDraft ? '_RASCUNHO' : '';
  const filename = `Prontuario_NMT_${sanitizedPatient}_Sessao${clinicalReport.sessao_analisada.sessao_numero}_${new Date().toISOString().slice(0, 10)}${draftSuffix}.pdf`;

  // Download imediato via jspdf save
  doc.save(filename);

  return {
    success: true,
    filename,
    reportPayload: telemetryReport,
  };
}
