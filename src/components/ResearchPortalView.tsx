import React, { useState } from 'react';
import {
  Database,
  FileCode,
  Download,
  ShieldCheck,
  CheckCircle2,
  Lock,
  Sparkles,
  Fingerprint,
  Share2,
  Layers,
  Search,
  BookOpen,
  Filter,
  Copy,
  Check,
} from 'lucide-react';
import {
  RESEARCH_COHORT_DATASET,
  ResearchCohortRecord,
  generateFhirObservationBundle,
} from '../data/familyAndInstitutionalData.ts';
import { useClinical } from '../context/ClinicalContext.tsx';

export const ResearchPortalView: React.FC = () => {
  const { addSessionLog, addNotification } = useClinical();

  const [activeResearchTab, setActiveResearchTab] = useState<'dataset' | 'tcle' | 'fhir_export'>('dataset');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [hasConsented, setHasConsented] = useState<boolean>(true);
  const [copiedJson, setCopiedJson] = useState<boolean>(false);
  const [copiedCsv, setCopiedCsv] = useState<boolean>(false);

  // Filtragem no dataset anonimizado
  const filteredDataset = RESEARCH_COHORT_DATASET.filter((rec) => {
    if (!searchTerm) return true;
    const q = searchTerm.toLowerCase();
    return (
      rec.patientPseudonymId.toLowerCase().includes(q) ||
      rec.cid11.toLowerCase().includes(q) ||
      rec.timbreAcustico.toLowerCase().includes(q) ||
      rec.escalaModal.toLowerCase().includes(q)
    );
  });

  // Bundle FHIR gerado
  const fhirBundle = generateFhirObservationBundle(filteredDataset);
  const fhirJsonString = JSON.stringify(fhirBundle, null, 2);

  // Gerador de CSV para REDCap
  const generateRedcapCsv = (records: ResearchCohortRecord[]): string => {
    const headers = [
      'record_id',
      'redcap_event_name',
      'age_years',
      'gender',
      'icd11_code',
      'support_level',
      'acoustic_bpm',
      'modal_scale',
      'timbre_family',
      'lowpass_cutoff_hz',
      'motor_latency_mean_ms',
      'phase_variance_ms',
      'ras_sync_index_pct',
      'ucl_dba',
      'sleep_prior_hours',
      'collection_timestamp',
    ];

    const rows = records.map((r) => [
      r.patientPseudonymId,
      'baseline_arm_1',
      r.idadeAnos,
      r.genero,
      `"${r.cid11}"`,
      r.nivelSuporte,
      r.bpmAcustico,
      `"${r.escalaModal}"`,
      `"${r.timbreAcustico}"`,
      r.filtroCorteHz,
      r.latenciaMediaMs,
      r.varianciaFaseMs,
      r.indiceSincronizacaoRAS,
      r.uclDba,
      r.horasSonoPrevia,
      r.timestampColeta,
    ]);

    return [headers.join(','), ...rows.map((row) => row.join(','))].join('\n');
  };

  const redcapCsvString = generateRedcapCsv(filteredDataset);

  const handleDownloadFhir = () => {
    const blob = new Blob([fhirJsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `resonare-fhir-r4-nmt-dataset-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);

    addSessionLog({
      categoria: 'salvaguarda',
      tipo: 'seguranca',
      titulo: 'Exportação de Dataset FHIR R4 Realizada',
      detalhes: `Exportados ${filteredDataset.length} registros anonimizados com hashes SHA-256 para pesquisa multicêntrica.`,
      severidade: 'sucesso',
    });
  };

  const handleDownloadRedcapCsv = () => {
    const blob = new Blob([redcapCsvString], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `resonare-redcap-nmt-export-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCopyJson = () => {
    navigator.clipboard.writeText(fhirJsonString);
    setCopiedJson(true);
    setTimeout(() => setCopiedJson(false), 2500);
  };

  const handleCopyCsv = () => {
    navigator.clipboard.writeText(redcapCsvString);
    setCopiedCsv(true);
    setTimeout(() => setCopiedCsv(false), 2500);
  };

  return (
    <div className="min-h-screen bg-[#FFF8F1] flex flex-col items-center p-3 sm:p-6 font-atkinson">
      <div className="w-full max-w-5xl flex flex-col gap-5">
        
        {/* ================= 1. CABEÇALHO DO MÓDULO DE PESQUISA ================= */}
        <div className="bg-[#FAF5EE] rounded-3xl p-5 sm:p-6 border border-[#E8E1DA] tactile-card flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-13 h-13 rounded-2xl bg-[#EEE8F9] text-[#665493] flex items-center justify-center font-bold text-xl shadow-inner">
              <Database className="w-7 h-7 text-[#665493]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-lexend font-bold text-xl sm:text-2xl text-[#1E1B17]">
                  Módulo de Pesquisa &amp; Bioética
                </h1>
                <span className="text-[10px] font-lexend font-bold px-2.5 py-0.5 rounded-full bg-[#EEE8F9] text-[#665493] border border-[#B4A0E5]/30">
                  Open Science &amp; FHIR R4
                </span>
              </div>
              <p className="text-xs text-[#635F59] mt-0.5">
                Dataset pioneiro de resposta neuromotora à música em TEA e condições do neurodesenvolvimento.
              </p>
            </div>
          </div>

          {/* Abas */}
          <div className="flex items-center gap-1.5 bg-[#F2EFEB] p-1.5 rounded-2xl border border-[#E0D9D1]">
            <button
              onClick={() => setActiveResearchTab('dataset')}
              className={`px-3.5 py-2 rounded-xl text-xs font-lexend font-bold transition-all ${
                activeResearchTab === 'dataset'
                  ? 'bg-white text-[#1E1B17] shadow-sm border border-[#D8CEBF]'
                  : 'text-[#635F59] hover:bg-white/60'
              }`}
            >
              📊 Banco de Dados Anonimizado
            </button>
            <button
              onClick={() => setActiveResearchTab('fhir_export')}
              className={`px-3.5 py-2 rounded-xl text-xs font-lexend font-bold transition-all ${
                activeResearchTab === 'fhir_export'
                  ? 'bg-white text-[#1E1B17] shadow-sm border border-[#D8CEBF]'
                  : 'text-[#635F59] hover:bg-white/60'
              }`}
            >
              ⚡ Export FHIR &amp; REDCap
            </button>
            <button
              onClick={() => setActiveResearchTab('tcle')}
              className={`px-3.5 py-2 rounded-xl text-xs font-lexend font-bold transition-all ${
                activeResearchTab === 'tcle'
                  ? 'bg-white text-[#1E1B17] shadow-sm border border-[#D8CEBF]'
                  : 'text-[#635F59] hover:bg-white/60'
              }`}
            >
              🛡️ TCLE Digital (LGPD Art. 11)
            </button>
          </div>
        </div>

        {/* =================================================================== */}
        {/* SUB-ABA 1: BANCO DE DADOS DE PADRÕES ACÚSTICOS + RESPOSTA MOTORA */}
        {/* =================================================================== */}
        {activeResearchTab === 'dataset' && (
          <div className="flex flex-col gap-4 animate-fade-in">
            {/* Banner de Impacto Científico */}
            <div className="bg-[#FAF5EE] rounded-3xl p-5 border border-[#E8E1DA] tactile-card">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                <div>
                  <h2 className="font-lexend font-bold text-base text-[#1E1B17]">
                    Dataset Multicêntrico de Resposta Neuromotora (Resonare Coorte BR)
                  </h2>
                  <p className="text-xs text-[#554E45]">
                    Padrões acústicos calibrados (BPM, timbres, harmônicos) correlacionados com latência motora e sincronização RAS.
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 absolute left-3 top-3 text-[#727971]" />
                    <input
                      type="text"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      placeholder="Filtrar por CID-11, ID ou timbre..."
                      className="bg-[#F2EFEB] border border-[#D8CEBF] rounded-xl pl-8 pr-3 py-1.5 text-xs text-[#2E2820] focus:outline-none focus:ring-1 focus:ring-[#7CA787]"
                    />
                  </div>
                </div>
              </div>

              {/* Tabela do Dataset */}
              <div className="overflow-x-auto rounded-2xl border border-[#E8E1DA]">
                <table className="w-full text-left text-xs bg-white">
                  <thead className="bg-[#FAF5EE] text-[#1E1B17] font-lexend font-bold border-b border-[#E8E1DA]">
                    <tr>
                      <th className="py-3 px-3">ID Anonimizado (Hash)</th>
                      <th className="py-3 px-3">Idade / CID-11</th>
                      <th className="py-3 px-3">Suporte</th>
                      <th className="py-3 px-3">Parâmetros Acústicos</th>
                      <th className="py-3 px-3">Latência Média</th>
                      <th className="py-3 px-3">Índice RAS</th>
                      <th className="py-3 px-3">Sono Prévio</th>
                      <th className="py-3 px-3">UCL Limiar</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F2EFEB]">
                    {filteredDataset.map((rec) => (
                      <tr key={rec.patientPseudonymId} className="hover:bg-[#FAF8F5] transition-colors">
                        <td className="py-3 px-3 font-mono font-bold text-[#665493] flex items-center gap-1.5">
                          <Fingerprint className="w-3.5 h-3.5 text-[#665493]" />
                          <span>{rec.patientPseudonymId}</span>
                        </td>
                        <td className="py-3 px-3">
                          <span className="font-semibold text-[#1E1B17]">{rec.idadeAnos}a</span> • {rec.cid11}
                        </td>
                        <td className="py-3 px-3">
                          <span className="px-2 py-0.5 rounded-full bg-[#EAE6E0] font-semibold text-[11px]">
                            Nível {rec.nivelSuporte}
                          </span>
                        </td>
                        <td className="py-3 px-3">
                          <span className="font-semibold text-[#3E674B]">{rec.bpmAcustico} BPM</span> • {rec.timbreAcustico}
                          <span className="block text-[10px] text-[#727971]">
                            {rec.escalaModal} (Filtro {rec.filtroCorteHz}Hz)
                          </span>
                        </td>
                        <td className="py-3 px-3 font-mono font-bold text-[#1E1B17]">
                          {rec.latenciaMediaMs} ms
                          <span className="block text-[10px] text-[#727971] font-normal">
                            DP ±{rec.varianciaFaseMs}ms
                          </span>
                        </td>
                        <td className="py-3 px-3">
                          <span className="font-mono font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-full border border-emerald-300">
                            {rec.indiceSincronizacaoRAS}%
                          </span>
                        </td>
                        <td className="py-3 px-3 text-[#554E45] font-semibold">
                          {rec.horasSonoPrevia} horas
                        </td>
                        <td className="py-3 px-3 font-mono text-[#554E45]">
                          {rec.uclDba} dBA
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* =================================================================== */}
        {/* SUB-ABA 2: EXPORTADOR PADRÃO FHIR R4 & REDCap */}
        {/* =================================================================== */}
        {activeResearchTab === 'fhir_export' && (
          <div className="flex flex-col gap-4 animate-fade-in">
            <div className="bg-[#FAF5EE] rounded-3xl p-5 border border-[#E8E1DA] tactile-card">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                <div>
                  <span className="text-[10px] font-lexend font-bold uppercase tracking-wider text-[#3E674B] bg-[#E2F1E6] px-2.5 py-0.5 rounded-full">
                    Interoperabilidade Médica Internacional
                  </span>
                  <h2 className="font-lexend font-bold text-lg text-[#1E1B17] mt-1">
                    Exportador Padrão FHIR R4 &amp; REDCap CSV
                  </h2>
                  <p className="text-xs text-[#554E45]">
                    Gere bundles compatíveis com sistemas hospitalares, OpenClinica e REDCap universitário.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    onClick={handleDownloadFhir}
                    className="px-4 py-2.5 rounded-xl bg-[#21432D] text-white text-xs font-lexend font-bold hover:bg-[#183322] transition-all flex items-center gap-1.5 shadow-sm"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Baixar JSON FHIR R4</span>
                  </button>

                  <button
                    onClick={handleDownloadRedcapCsv}
                    className="px-4 py-2.5 rounded-xl bg-[#126397] text-white text-xs font-lexend font-bold hover:bg-[#0d4f7c] transition-all flex items-center gap-1.5 shadow-sm"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Baixar REDCap CSV</span>
                  </button>
                </div>
              </div>

              {/* Prévia do Código FHIR JSON */}
              <div className="mb-4">
                <div className="flex items-center justify-between bg-[#1E1B17] text-[#FAF5EE] px-4 py-2 rounded-t-xl text-xs font-mono">
                  <span>HL7 FHIR R4 • Bundle (Observation Collection)</span>
                  <button
                    onClick={handleCopyJson}
                    className="flex items-center gap-1 text-[#A5D1AF] hover:text-white transition-colors"
                  >
                    {copiedJson ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedJson ? 'Copiado!' : 'Copiar JSON'}</span>
                  </button>
                </div>
                <pre className="bg-[#151311] text-[#E0D9D1] p-4 rounded-b-xl text-[11px] font-mono overflow-x-auto max-h-64 leading-relaxed">
                  {fhirJsonString.slice(0, 1500)}...
                </pre>
              </div>

              {/* Prévia do CSV REDCap */}
              <div>
                <div className="flex items-center justify-between bg-[#1E1B17] text-[#FAF5EE] px-4 py-2 rounded-t-xl text-xs font-mono">
                  <span>REDCap Clinical Trial Instrument Format (.csv)</span>
                  <button
                    onClick={handleCopyCsv}
                    className="flex items-center gap-1 text-[#93C5FD] hover:text-white transition-colors"
                  >
                    {copiedCsv ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedCsv ? 'Copiado!' : 'Copiar CSV'}</span>
                  </button>
                </div>
                <pre className="bg-[#151311] text-[#E0D9D1] p-4 rounded-b-xl text-[11px] font-mono overflow-x-auto max-h-48 leading-relaxed">
                  {redcapCsvString}
                </pre>
              </div>
            </div>
          </div>
        )}

        {/* =================================================================== */}
        {/* SUB-ABA 3: TERMO DE CONSENTIMENTO LIVRE E ESCLARECIDO (TCLE) */}
        {/* =================================================================== */}
        {activeResearchTab === 'tcle' && (
          <div className="flex flex-col gap-4 animate-fade-in">
            <div className="bg-[#FAF5EE] rounded-3xl p-5 sm:p-6 border border-[#E8E1DA] tactile-card">
              <div className="flex items-center justify-between pb-3 border-b border-[#E8E1DA] mb-4">
                <div>
                  <span className="text-[10px] font-lexend font-bold uppercase tracking-wider text-emerald-800 bg-emerald-100 px-2.5 py-0.5 rounded-full border border-emerald-300">
                    Comitê de Ética em Pesquisa (CEP / CONEP • Resolução CNS 466/12)
                  </span>
                  <h2 className="font-lexend font-bold text-lg text-[#1E1B17] mt-1.5">
                    Termo de Consentimento Livre e Esclarecido Digital (TCLE)
                  </h2>
                </div>

                <div className="flex items-center gap-1.5 text-xs text-emerald-800 bg-emerald-100 px-3 py-1.5 rounded-xl border border-emerald-300 font-semibold">
                  <ShieldCheck className="w-4 h-4 text-emerald-700" />
                  <span>Assinatura Digital Válida</span>
                </div>
              </div>

              <div className="prose prose-sm text-[#554E45] space-y-3 text-xs leading-relaxed max-w-none">
                <p>
                  <strong>Título do Projeto:</strong> Avaliação do Entrainment Rítmico e Sincronização
                  Sensório-Motora em Indivíduos com Transtorno do Espectro Autista através de Telemetria Acústica Digital.
                </p>
                <p>
                  <strong>Garantia de Anonimização (LGPD Art. 11 e Art. 13):</strong> Todos os dados
                  coletados pelo ecossistema Resonare são convertidos em identificadores pseudonimizados
                  por algoritmo irreversível (SHA-256). Nenhum nome completo, documento, endereço ou dado
                  diretamente identificável é compartilhado com a base científica pública ou parceiros acadêmicos.
                </p>
                <p>
                  <strong>Direito de Revogação:</strong> O responsável legal poderá solicitar a qualquer
                  momento a exclusão de seus registros do banco de pesquisa, sem qualquer prejuízo ao
                  atendimento clínico continuado do paciente na instituição.
                </p>
              </div>

              <div className="mt-5 p-4 rounded-2xl bg-white border border-[#E8E1DA] flex flex-col sm:flex-row items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="consent-check"
                    checked={hasConsented}
                    onChange={(e) => setHasConsented(e.target.checked)}
                    className="w-4 h-4 text-[#3E674B] rounded accent-[#3E674B] cursor-pointer"
                  />
                  <label htmlFor="consent-check" className="text-xs text-[#1E1B17] font-semibold cursor-pointer">
                    Autorizo o uso anônimo dos dados neuromotores para avanço científico da Musicoterapia Neurológica.
                  </label>
                </div>

                <span className="text-[11px] font-mono text-[#727971] shrink-0">
                  Status: <strong>{hasConsented ? 'AUTORIZADO (Ativo)' : 'REVOGADO'}</strong>
                </span>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
