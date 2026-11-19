import React, { useState } from 'react';
import {
  X,
  Sparkles,
  Sliders,
  ShieldAlert,
  Headphones,
  Activity,
  Heart,
  Zap,
  CheckCircle2,
  AlertTriangle,
  Info,
  Waves,
  Fingerprint,
  Compass,
} from 'lucide-react';
import { StructuredSensoryProfile, PatientProfile } from '../types/clinical.ts';
import { DEFAULT_SENSORY_PROFILES } from '../data/sensoryProfilesData.ts';
import { useClinical } from '../context/ClinicalContext.tsx';

interface SensoryProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  patient: PatientProfile;
}

export const SensoryProfileModal: React.FC<SensoryProfileModalProps> = ({
  isOpen,
  onClose,
  patient,
}) => {
  const { updatePrescription, addSessionLog, addNotification } = useClinical();

  // Obter perfil do paciente ou fallback para Lucas
  const initialProfile =
    DEFAULT_SENSORY_PROFILES[patient.id] ||
    DEFAULT_SENSORY_PROFILES[patient.prontuario] ||
    DEFAULT_SENSORY_PROFILES['NH-48291'];

  const [profile, setProfile] = useState<StructuredSensoryProfile>(initialProfile);
  const [activeDomainTab, setActiveDomainTab] = useState<'auditivo' | 'tatile' | 'vestibular' | 'nmt_ia'>('auditivo');
  const [appliedNotice, setAppliedNotice] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleApplyAiPrescription = () => {
    const rec = profile.recomendacaoPrescritivaIA;
    updatePrescription({
      bpm: rec.bpmAlvo,
      escala: rec.escalaSugerida,
      timbre_global: rec.timbreRecomendado,
      filtro_corte_khz: rec.corteFrequenciaKhz,
      envelope_ataque_ms: rec.envelopeAtaqueMs,
      limiter_65dba: true,
    });

    addSessionLog({
      categoria: 'salvaguarda',
      tipo: 'seguranca',
      titulo: 'Prescrição NMT Baseada em Perfil Sensorial SSP/SPM Aplicada',
      detalhes: `Ajustado para ${rec.bpmAlvo} BPM (${rec.escalaSugerida}, ${rec.timbreRecomendado}) com corte em ${rec.corteFrequenciaKhz}kHz e limiter de ${rec.limiterDba}dBA.`,
      severidade: 'sucesso',
    });

    addNotification({
      tipo: 'laudo_ia',
      titulo: 'Prescrição Sensorial SSP/SPM Aplicada',
      mensagem: `Parâmetros calibrados para ${patient.nome}: ${rec.bpmAlvo} BPM com ${rec.timbreRecomendado}.`,
      pacienteNome: patient.nome,
      prontuario: patient.prontuario,
      prioridade: 'media',
      acaoLabel: 'Ver Tablet',
      acaoView: 'prado',
    });

    setAppliedNotice('✓ Parâmetros SSP/SPM sincronizados com o Tablet do Paciente!');
    setTimeout(() => setAppliedNotice(null), 3500);
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#1E1B17]/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5 overflow-y-auto font-atkinson animate-fade-in">
      <div className="bg-[#FAF5EE] w-full max-w-4xl rounded-[2.5rem] border border-[#E8E1DA] shadow-2xl flex flex-col max-h-[92vh] overflow-hidden tactile-card">
        {/* Modal Header */}
        <div className="p-6 border-b border-[#E8E1DA] flex items-center justify-between bg-[#F4EDE5]">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-[#3E674B] text-white flex items-center justify-center shadow-md">
              <Headphones className="w-6 h-6 text-[#A5D1AF]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-lexend font-bold text-lg sm:text-xl text-[#1E1B17]">
                  Avaliação Sensorial Estruturada (SSP / SPM)
                </h2>
                <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#E2F1E6] text-[#21432D] border border-[#7CA787]/40">
                  Short Sensory Profile
                </span>
              </div>
              <p className="text-xs text-[#635F59] mt-0.5">
                Paciente: <strong className="text-[#1E1B17]">{patient.nome}</strong> • Prontuário{' '}
                <span className="font-mono text-[#414942] font-semibold">{patient.prontuario}</span> • Escore SSP Global:{' '}
                <strong className="text-[#3E674B]">{profile.escoreGlobalSspSpm}/100</strong> ({profile.classificacaoPerfil})
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-10 h-10 rounded-2xl bg-white border border-[#D8CEBF] text-[#554E45] hover:text-[#1E1B17] hover:bg-[#FAF3EB] flex items-center justify-center transition-colors shadow-xs"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-2 p-3 bg-[#EFE9DF] border-b border-[#E0D9D1] px-6 overflow-x-auto">
          <button
            onClick={() => setActiveDomainTab('auditivo')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-lexend font-bold transition-all ${
              activeDomainTab === 'auditivo'
                ? 'bg-[#3E674B] text-white shadow-sm'
                : 'text-[#635F59] hover:bg-white/60'
            }`}
          >
            <Waves className="w-3.5 h-3.5" />
            <span>Perfil Auditivo (7 Domínios)</span>
          </button>

          <button
            onClick={() => setActiveDomainTab('tatile')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-lexend font-bold transition-all ${
              activeDomainTab === 'tatile'
                ? 'bg-[#3E674B] text-white shadow-sm'
                : 'text-[#635F59] hover:bg-white/60'
            }`}
          >
            <Fingerprint className="w-3.5 h-3.5" />
            <span>Perfil Tátil-Proprioceptivo</span>
          </button>

          <button
            onClick={() => setActiveDomainTab('vestibular')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-lexend font-bold transition-all ${
              activeDomainTab === 'vestibular'
                ? 'bg-[#3E674B] text-white shadow-sm'
                : 'text-[#635F59] hover:bg-white/60'
            }`}
          >
            <Compass className="w-3.5 h-3.5" />
            <span>Perfil Vestibular &amp; Vagal</span>
          </button>

          <button
            onClick={() => setActiveDomainTab('nmt_ia')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-lexend font-bold transition-all ml-auto ${
              activeDomainTab === 'nmt_ia'
                ? 'bg-[#665493] text-white shadow-sm'
                : 'text-[#665493] bg-[#EEE8F9] hover:bg-[#E3DAF4]'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Síntese Gemini NMT IA</span>
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto flex-1 space-y-5">
          {/* Toast de Aplicação */}
          {appliedNotice && (
            <div className="p-3.5 rounded-2xl bg-[#2D5A38] text-white flex items-center gap-3 text-xs font-lexend font-semibold shadow-md border border-[#7CA787]">
              <CheckCircle2 className="w-4 h-4 text-[#A5D1AF]" />
              <span>{appliedNotice}</span>
            </div>
          )}

          {/* TAB 1: AUDITIVO (7 DOMÍNIOS) */}
          {activeDomainTab === 'auditivo' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-lexend font-bold text-sm text-[#1E1B17]">
                    Mapeamento Neuroacústico Central
                  </h3>
                  <p className="text-xs text-[#727971]">
                    Baseado no Perfil Sensorial Curto (SSP) e Processamento Auditivo Central (DPAC)
                  </p>
                </div>
                <span className="text-[11px] font-semibold text-[#126397] bg-[#E8F1FA] px-3 py-1 rounded-xl border border-[#B3D4F0]">
                  UCL Máximo: {profile.auditivo.limiarDesconfortoUclDba} dBA
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* 1. Tolerância a Agudos */}
                <div className="bg-white/80 p-4 rounded-2xl border border-[#E8E1DA] space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-lexend font-bold text-[#1E1B17]">
                      1. Tolerância a Agudos (Frequência de Corte)
                    </span>
                    <span className="font-mono text-[#3E674B] font-bold">
                      {profile.auditivo.toleranciaFrequenciasAgudasHz} Hz
                    </span>
                  </div>
                  <div className="w-full bg-[#EAE6E0] h-2.5 rounded-full overflow-hidden">
                    <div
                      className="bg-[#3E674B] h-full rounded-full transition-all"
                      style={{
                        width: `${Math.min(100, (profile.auditivo.toleranciaFrequenciasAgudasHz / 10000) * 100)}%`,
                      }}
                    ></div>
                  </div>
                  <p className="text-[11px] text-[#727971]">
                    Frequências acima de {profile.auditivo.toleranciaFrequenciasAgudasHz} Hz geram estresse coclear.
                  </p>
                </div>

                {/* 2. Headroom de Amplitude */}
                <div className="bg-white/80 p-4 rounded-2xl border border-[#E8E1DA] space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-lexend font-bold text-[#1E1B17]">
                      2. Tolerância a Variações de Amplitude
                    </span>
                    <span className="font-mono text-[#126397] font-bold">
                      ±{profile.auditivo.toleranciaVariacaoAmplitudeDb} dB
                    </span>
                  </div>
                  <div className="w-full bg-[#EAE6E0] h-2.5 rounded-full overflow-hidden">
                    <div
                      className="bg-[#126397] h-full rounded-full transition-all"
                      style={{ width: `${(profile.auditivo.toleranciaVariacaoAmplitudeDb / 24) * 100}%` }}
                    ></div>
                  </div>
                  <p className="text-[11px] text-[#727971]">
                    Margem dinâmica segura para evitar choques acústicos por transientes.
                  </p>
                </div>

                {/* 3. Latência de Sobrecarga */}
                <div className="bg-white/80 p-4 rounded-2xl border border-[#E8E1DA] space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-lexend font-bold text-[#1E1B17]">
                      3. Latência de Sobrecarga Auditiva
                    </span>
                    <span className="font-mono text-amber-800 font-bold">
                      {profile.auditivo.latenciaSobrecargaMs} ms
                    </span>
                  </div>
                  <div className="w-full bg-[#EAE6E0] h-2.5 rounded-full overflow-hidden">
                    <div
                      className="bg-amber-600 h-full rounded-full transition-all"
                      style={{ width: `${(profile.auditivo.latenciaSobrecargaMs / 5000) * 100}%` }}
                    ></div>
                  </div>
                  <p className="text-[11px] text-[#727971]">
                    Tempo médio antes do disparo de desconforto sob estímulo contínuo.
                  </p>
                </div>

                {/* 4. Limiar de Desconforto (UCL) */}
                <div className="bg-white/80 p-4 rounded-2xl border border-[#E8E1DA] space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-lexend font-bold text-[#1E1B17]">
                      4. Limiar de Desconforto (UCL)
                    </span>
                    <span className="font-mono text-rose-700 font-bold">
                      {profile.auditivo.limiarDesconfortoUclDba} dBA
                    </span>
                  </div>
                  <div className="w-full bg-[#EAE6E0] h-2.5 rounded-full overflow-hidden">
                    <div
                      className="bg-rose-600 h-full rounded-full transition-all"
                      style={{ width: `${(profile.auditivo.limiarDesconfortoUclDba / 90) * 100}%` }}
                    ></div>
                  </div>
                  <p className="text-[11px] text-[#727971]">
                    Teto máximo de pressão sonora tolerada antes de dor/desregulação.
                  </p>
                </div>

                {/* 5. Razão Rítmico vs Melódico */}
                <div className="bg-white/80 p-4 rounded-2xl border border-[#E8E1DA] space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-lexend font-bold text-[#1E1B17]">
                      5. Resposta Rítmica vs. Melódica
                    </span>
                    <span className="font-mono text-[#665493] font-bold">
                      {profile.auditivo.razaoRitmicoMelodicoPct}% Melódico
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-[10px] text-[#727971]">
                    <span>100% Percussivo</span>
                    <div className="flex-1 bg-[#EAE6E0] h-2.5 rounded-full overflow-hidden">
                      <div
                        className="bg-[#665493] h-full rounded-full transition-all"
                        style={{ width: `${profile.auditivo.razaoRitmicoMelodicoPct}%` }}
                      ></div>
                    </div>
                    <span>100% Melódico</span>
                  </div>
                </div>

                {/* 6. Preferência Tonal e Dinâmica */}
                <div className="bg-white/80 p-4 rounded-2xl border border-[#E8E1DA] flex flex-col justify-between">
                  <div className="space-y-1">
                    <span className="font-lexend font-bold text-xs text-[#1E1B17] block">
                      6 e 7. Preferência Tonal &amp; Dinâmica
                    </span>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="px-2.5 py-1 rounded-xl bg-[#EAF3EC] text-[#21432D] text-xs font-semibold border border-[#7CA787]/30 capitalize">
                        Tonalidade: {profile.auditivo.preferenciaTonal}
                      </span>
                      <span className="px-2.5 py-1 rounded-xl bg-[#FAF3EB] text-[#2E2820] text-xs font-semibold border border-[#D8CEBF]">
                        Dinâmica: {profile.auditivo.preferenciaDinamica}
                      </span>
                    </div>
                  </div>
                  <span className="text-[11px] text-[#727971] mt-2 block">
                    Gera maior receptividade auditiva sem indução de hipervigilância.
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: TÁTIL-PROPRIOCEPTIVO */}
          {activeDomainTab === 'tatile' && (
            <div className="space-y-4">
              <div>
                <h3 className="font-lexend font-bold text-sm text-[#1E1B17]">
                  Via Somatossensorial &amp; Vibroacústica
                </h3>
                <p className="text-xs text-[#727971]">
                  Fundamental em TEA nível 3 para complementar ou substituir a via auditiva sobrecarregada
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-white/80 p-4 rounded-2xl border border-[#E8E1DA] space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-lexend font-bold text-[#1E1B17]">
                      Aceitação Vibroacústica Corporal
                    </span>
                    <span className="font-mono text-[#3E674B] font-bold">
                      {profile.tatileProprioceptivo.aceitacaoVibroacusticaCorporalPct}%
                    </span>
                  </div>
                  <div className="w-full bg-[#EAE6E0] h-2.5 rounded-full overflow-hidden">
                    <div
                      className="bg-[#3E674B] h-full rounded-full transition-all"
                      style={{ width: `${profile.tatileProprioceptivo.aceitacaoVibroacusticaCorporalPct}%` }}
                    ></div>
                  </div>
                  <p className="text-[11px] text-[#727971]">
                    Alta resposta a frequências entre 40 e 80 Hz aplicadas ao tórax e membros.
                  </p>
                </div>

                <div className="bg-white/80 p-4 rounded-2xl border border-[#E8E1DA] space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-lexend font-bold text-[#1E1B17]">
                      Condução Óssea vs. Via Aérea
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-[#E2F1E6] text-[#21432D] font-bold text-[10px]">
                      {profile.tatileProprioceptivo.preferenciaConducaoOssea ? 'Indicado / Prioritário' : 'Opcional'}
                    </span>
                  </div>
                  <p className="text-xs text-[#554E45] leading-relaxed">
                    A condução óssea desvia do tímpano hipersensível, estimulando diretamente a cóclea e o sistema límbico.
                  </p>
                </div>

                <div className="bg-white/80 p-4 rounded-2xl border border-[#E8E1DA] space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-lexend font-bold text-[#1E1B17]">
                      Necessidade de Pressão Profunda
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 font-bold text-[10px] uppercase">
                      {profile.tatileProprioceptivo.necessidadePressaoProfunda}
                    </span>
                  </div>
                  <p className="text-xs text-[#554E45]">
                    Recomenda-se colete proprioceptivo ponderado durante sessões musicais de foco.
                  </p>
                </div>

                <div className="bg-white/80 p-4 rounded-2xl border border-[#E8E1DA] space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-lexend font-bold text-[#1E1B17]">
                      Decaimento Tátil Sustentado
                    </span>
                    <span className="font-mono text-[#126397] font-bold">
                      {profile.tatileProprioceptivo.toleranciaDecaimentoToqueSegundos} s
                    </span>
                  </div>
                  <p className="text-xs text-[#554E45]">
                    Tempo em segundos de ressonância mecânica que o paciente tolera sem sobrecarga.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: VESTIBULAR */}
          {activeDomainTab === 'vestibular' && (
            <div className="space-y-4">
              <div>
                <h3 className="font-lexend font-bold text-sm text-[#1E1B17]">
                  Regulação Vestibular &amp; Frequência Cardíaca
                </h3>
                <p className="text-xs text-[#727971]">
                  Ritmo musical como acoplador neurovegetativo com base no andamento basal
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-white/80 p-4 rounded-2xl border border-[#E8E1DA] flex items-center justify-between">
                  <div>
                    <span className="text-xs text-[#727971] block">FC em Repouso do Paciente</span>
                    <strong className="text-xl font-lexend font-bold text-[#1E1B17]">
                      {profile.vestibular.frequenciaCardiacaRepousoBpm} BPM
                    </strong>
                  </div>
                  <div className="w-10 h-10 rounded-xl bg-rose-50 border border-rose-200 text-rose-600 flex items-center justify-center">
                    <Heart className="w-5 h-5" />
                  </div>
                </div>

                <div className="bg-white/80 p-4 rounded-2xl border border-[#E8E1DA] flex items-center justify-between">
                  <div>
                    <span className="text-xs text-[#727971] block">BPM Ideal de Regulação Vestibular</span>
                    <strong className="text-xl font-lexend font-bold text-[#3E674B]">
                      {profile.vestibular.bpmIdealRegulacaoVestibular} BPM
                    </strong>
                  </div>
                  <div className="w-10 h-10 rounded-xl bg-[#EAF3EC] border border-[#7CA787] text-[#3E674B] flex items-center justify-center">
                    <Compass className="w-5 h-5" />
                  </div>
                </div>
              </div>

              <div className="bg-white/80 p-4 rounded-2xl border border-[#E8E1DA] space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-lexend font-bold text-[#1E1B17]">
                    Acoplamento Movimento-Ritmo
                  </span>
                  <span className="text-xs text-[#3E674B] font-semibold capitalize">
                    {profile.vestibular.acoplamentoMovimentoRitmo.replace('_', ' ')}
                  </span>
                </div>
                <p className="text-xs text-[#554E45] leading-relaxed">
                  O andamento musical calibrado com 10-15% abaixo da FC em repouso induz naturalmente a desaceleração autonômica e estabilização vagal.
                </p>
              </div>
            </div>
          )}

          {/* TAB 4: SÍNTESE GEMINI NMT IA */}
          {activeDomainTab === 'nmt_ia' && (
            <div className="space-y-4">
              <div className="bg-linear-to-br from-[#EEE8F9] to-[#FAF5EE] p-5 rounded-3xl border-2 border-[#B4A0E5]/50 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-lexend font-bold text-[#483570] flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-[#665493]" />
                    Recomendação Automatizada da IA (SSP / SPM → Prescritor)
                  </span>
                  <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded-full bg-[#EEE8F9] text-[#665493] border border-[#B4A0E5]/40">
                    Acurácia: 97.4%
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  <div className="bg-white/80 p-3 rounded-xl border border-[#B4A0E5]/30">
                    <span className="text-[10px] text-[#727971] block font-lexend">BPM Ótimo</span>
                    <strong className="text-sm text-[#1E1B17] font-bold">
                      {profile.recomendacaoPrescritivaIA.bpmAlvo} BPM
                    </strong>
                  </div>

                  <div className="bg-white/80 p-3 rounded-xl border border-[#B4A0E5]/30">
                    <span className="text-[10px] text-[#727971] block font-lexend">Escala Indicada</span>
                    <strong className="text-xs text-[#3E674B] font-bold truncate block">
                      {profile.recomendacaoPrescritivaIA.escalaSugerida}
                    </strong>
                  </div>

                  <div className="bg-white/80 p-3 rounded-xl border border-[#B4A0E5]/30">
                    <span className="text-[10px] text-[#727971] block font-lexend">Timbre Global</span>
                    <strong className="text-xs text-[#126397] font-bold truncate block">
                      {profile.recomendacaoPrescritivaIA.timbreRecomendado}
                    </strong>
                  </div>

                  <div className="bg-white/80 p-3 rounded-xl border border-[#B4A0E5]/30">
                    <span className="text-[10px] text-[#727971] block font-lexend">Corte / Limiter</span>
                    <strong className="text-xs text-rose-700 font-bold block">
                      {profile.recomendacaoPrescritivaIA.corteFrequenciaKhz}kHz • {profile.recomendacaoPrescritivaIA.limiterDba}dBA
                    </strong>
                  </div>
                </div>

                <div className="p-3 bg-white/70 rounded-2xl border border-[#B4A0E5]/20 text-xs text-[#3E3831] leading-relaxed">
                  <strong className="text-[#483570] block font-lexend text-[11px] mb-1">
                    Justificativa Neurocientífica NMT:
                  </strong>
                  {profile.recomendacaoPrescritivaIA.justificativaCientifica}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer with Actions */}
        <div className="p-5 border-t border-[#E8E1DA] bg-[#F4EDE5] flex flex-col sm:flex-row items-center justify-between gap-3">
          <span className="text-xs text-[#727971] font-atkinson">
            Avaliação vinculada ao prontuário eletrônico conforme a LGPD e normas do NMT.
          </span>

          <div className="flex items-center gap-2.5 w-full sm:w-auto">
            <button
              onClick={onClose}
              className="flex-1 sm:flex-initial px-4 py-2.5 rounded-xl bg-white border border-[#D8CEBF] text-[#2E2820] font-lexend text-xs font-semibold hover:bg-[#FAF3EB] transition-colors"
            >
              Fechar
            </button>

            <button
              onClick={handleApplyAiPrescription}
              className="flex-1 sm:flex-initial px-5 py-2.5 rounded-xl bg-[#3E674B] text-white font-lexend text-xs font-bold hover:bg-[#34573F] transition-all shadow-sm flex items-center justify-center gap-2 cursor-pointer"
            >
              <Sparkles className="w-4 h-4 text-[#A5D1AF]" />
              <span>Aplicar Parâmetros SSP no Tablet</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
