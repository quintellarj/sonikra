import React from 'react';
import { CheckCircle2, ShieldCheck, Sliders, Clock, Zap } from 'lucide-react';
import { AcousticParameters } from '../../types/clinical.ts';

interface TherapistNotesState {
  atencao: number;
  regulacao: number;
  controleMotor: number;
  parecer: string;
}

interface AssessmentAndPrescriberSectionProps {
  therapistNotes: TherapistNotesState;
  setTherapistNotes: React.Dispatch<React.SetStateAction<TherapistNotesState>>;
  lgpdAccess: { allowed: boolean; reason: string };
  prescription: AcousticParameters;
  updatePrescription: (params: Partial<AcousticParameters>) => void;
  auditionPad: (padIndex: number, specificTimbre?: string) => void;
  onSaveDraft: () => void;
  onAuditSession: () => void;
  onSyncTablet: () => void;
}

export const AssessmentAndPrescriberSection: React.FC<AssessmentAndPrescriberSectionProps> = ({
  therapistNotes,
  setTherapistNotes,
  lgpdAccess,
  prescription,
  updatePrescription,
  auditionPad,
  onSaveDraft,
  onAuditSession,
  onSyncTablet,
}) => (
  <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
    {/* LEFT: Avaliação Longitudinal da Sessão */}
    <div className="bg-[#FAF5EE] rounded-[2.25rem] p-6 border border-[#E8E1DA] tactile-card flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-lexend font-bold text-base text-[#1E1B17] flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-[#3E674B]" />
              Avaliação Longitudinal da Sessão
            </h3>
            <span className="text-xs text-[#727971]">
              Escalas Likert e Parecer Clínico Neuromusical
            </span>
          </div>
          <span className="text-xs font-lexend font-bold px-3 py-1 rounded-full bg-[#EAE6E0] text-[#414942]">
            Sessão #14 • Hoje
          </span>
        </div>

        {/* Likert Scale 1: Atenção Sustentada & Foco */}
        <div className="mb-4">
          <div className="flex items-center justify-between text-xs mb-1.5">
            <span className="font-lexend font-bold text-[#1E1B17]">
              Atenção Sustentada &amp; Foco
            </span>
            <span className="text-[11px] text-[#3E674B] font-semibold">
              (Tempo em tarefa musical) Nível 4 - Alta Consistência
            </span>
          </div>
          <div className="grid grid-cols-5 gap-1.5">
            {[
              { val: 1, label: '1. Disperso' },
              { val: 2, label: '2. Flutuante' },
              { val: 3, label: '3. Moderado' },
              { val: 4, label: '4. Estável' },
              { val: 5, label: '5. Ótimo' },
            ].map((item) => (
              <button
                key={item.val}
                onClick={() => setTherapistNotes((prev) => ({ ...prev, atencao: item.val }))}
                className={`py-2 px-1 text-[11px] font-lexend rounded-xl transition-all ${
                  therapistNotes.atencao === item.val
                    ? 'bg-[#3E674B] text-white font-bold shadow-sm'
                    : 'bg-[#F2EFEB] text-[#635F59] hover:bg-[#EAE6E0]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {/* Likert Scale 2: Regulação Emocional & Humor */}
        <div className="mb-4">
          <div className="flex items-center justify-between text-xs mb-1.5">
            <span className="font-lexend font-bold text-[#1E1B17]">
              Regulação Emocional &amp; Humor
            </span>
            <span className="text-[11px] text-[#665493] font-semibold">
              (Ausência de estressores) Nível 4 - Calmo e Cooperativo
            </span>
          </div>
          <div className="grid grid-cols-5 gap-1.5">
            {[
              { val: 1, label: '1. Agitado' },
              { val: 2, label: '2. Tenso' },
              { val: 3, label: '3. Neutro' },
              { val: 4, label: '4. Calmo' },
              { val: 5, label: '5. Radiante' },
            ].map((item) => (
              <button
                key={item.val}
                onClick={() => setTherapistNotes((prev) => ({ ...prev, regulacao: item.val }))}
                className={`py-2 px-1 text-[11px] font-lexend rounded-xl transition-all ${
                  therapistNotes.regulacao === item.val
                    ? 'bg-[#665493] text-white font-bold shadow-sm'
                    : 'bg-[#F2EFEB] text-[#635F59] hover:bg-[#EAE6E0]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {/* Likert Scale 3: Previsibilidade e Controle Motor */}
        <div className="mb-4">
          <div className="flex items-center justify-between text-xs mb-1.5">
            <span className="font-lexend font-bold text-[#1E1B17]">
              Previsibilidade e Controle Motor
            </span>
            <span className="text-[11px] text-[#126397] font-semibold">
              (Coordenação visuo-motora) Nível 3 - Coordenação Funcional
            </span>
          </div>
          <div className="grid grid-cols-5 gap-1.5">
            {[
              { val: 1, label: '1. Hesitante' },
              { val: 2, label: '2. Instável' },
              { val: 3, label: '3. Funcional' },
              { val: 4, label: '4. Fluído' },
              { val: 5, label: '5. Automatizado' },
            ].map((item) => (
              <button
                key={item.val}
                onClick={() => setTherapistNotes((prev) => ({ ...prev, controleMotor: item.val }))}
                className={`py-2 px-1 text-[11px] font-lexend rounded-xl transition-all ${
                  therapistNotes.controleMotor === item.val
                    ? 'bg-[#126397] text-white font-bold shadow-sm'
                    : 'bg-[#F2EFEB] text-[#635F59] hover:bg-[#EAE6E0]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {/* Parecer Qualitativo do Terapeuta com LGPD Protection */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="text-xs font-lexend font-bold text-[#1E1B17]">
              Parecer Qualitativo do Terapeuta
            </label>
            <span className="text-[10px] text-[#727971]">
              {lgpdAccess.allowed ? 'Cruzado com relato da família' : 'Sob sigilo médico-terapêutico'}
            </span>
          </div>
          {lgpdAccess.allowed ? (
            <textarea
              rows={3}
              value={therapistNotes.parecer}
              onChange={(e) => setTherapistNotes((prev) => ({ ...prev, parecer: e.target.value }))}
              className="w-full bg-[#F2EFEB] border border-[#D8CEBF] rounded-2xl p-3 text-xs text-[#2E2820] leading-relaxed focus:outline-none focus:ring-1 focus:ring-[#7CA787]"
            />
          ) : (
            <div className="w-full bg-[#F5EDE0] border border-[#E0D0BE] rounded-2xl p-3 text-xs text-[#8A7561] flex items-center justify-between">
              <span className="font-mono text-sm tracking-widest text-[#B39D82]">
                ••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••
              </span>
              <span className="text-[11px] font-semibold text-amber-900 bg-amber-100 px-2 py-0.5 rounded border border-amber-300 ml-2">
                🔒 Sigilo LGPD Ativo
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="mt-5 pt-3 border-t border-[#E8E1DA] flex items-center justify-end gap-3">
        <button
          onClick={onSaveDraft}
          disabled={!lgpdAccess.allowed}
          className={`px-4 py-2.5 rounded-xl border text-xs font-semibold transition-all ${
            lgpdAccess.allowed
              ? 'bg-[#FAF3EB] border-[#D8CEBF] text-[#2E2820] hover:bg-[#F2EFEB] font-lexend'
              : 'bg-[#F2EFEB] border-[#D8CEBF] text-[#8A8276] cursor-not-allowed opacity-60'
          }`}
        >
          Salvar Rascunho
        </button>

        <button
          onClick={onAuditSession}
          disabled={!lgpdAccess.allowed}
          className={`px-5 py-2.5 rounded-xl font-lexend text-xs font-semibold shadow-sm flex items-center gap-2 transition-all ${
            lgpdAccess.allowed
              ? 'bg-[#3E674B] text-white hover:bg-[#34573F]'
              : 'bg-[#8A8276] text-[#EAE6E0] cursor-not-allowed opacity-60'
          }`}
        >
          <ShieldCheck className="w-4 h-4" />
          <span>{lgpdAccess.allowed ? 'Assinar & Auditar Sessão' : 'Assinatura Bloqueada (LGPD)'}</span>
        </button>
      </div>
    </div>

    {/* RIGHT: Prescritor Dinâmico de Trilha Acústica */}
    <div className="bg-[#FAF5EE] rounded-[2.25rem] p-6 border border-[#E8E1DA] tactile-card flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-lexend font-bold text-base text-[#1E1B17] flex items-center gap-2">
              <Sliders className="w-5 h-5 text-[#3E674B]" />
              Prescritor Dinâmico de Trilha Acústica
            </h3>
            <span className="text-xs text-[#727971]">
              Sincronização Direta com o Tablet Sensorial de Lucas
            </span>
          </div>
          <span className="text-xs font-lexend font-bold px-3 py-1 rounded-full bg-[#E2F1E6] text-[#21432D] border border-[#7CA787]/30 flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            Tablet Pareado
          </span>
        </div>

        {/* 1. Escala Terapêutica & Carga Cognitiva */}
        <div className="mb-4">
          <div className="flex items-center justify-between mb-2">
            <label className="text-xs font-lexend font-bold text-[#1E1B17]">
              1. Escala Terapêutica &amp; Carga Cognitiva
            </label>
            <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#EBF2F7] text-[#126397]">
              {prescription.numero_notas === 3 ? '3 Notas Ativas (Alívio)' : '5 Notas Ativas'}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <button
              onClick={() =>
                updatePrescription({
                  escala: 'Pentatônica Simplificada (3 Notas)',
                  numero_notas: 3,
                })
              }
              className={`p-2.5 rounded-2xl text-left border-2 transition-all ${
                prescription.escala === 'Pentatônica Simplificada (3 Notas)'
                  ? 'bg-[#EAF3EC] border-[#3E674B] text-[#21432D] shadow-sm font-semibold'
                  : 'bg-[#F2EFEB] text-[#2E2820] border-[#E0D9D1] hover:bg-[#EAE6E0]'
              }`}
            >
              <div className="flex items-center justify-between">
                <strong className="font-lexend text-xs block">⭐ Pentatônica (3 Notas)</strong>
                <span className="text-[9px] px-1.5 py-0.2 bg-[#3E674B] text-white rounded font-bold">
                  Baixa Carga
                </span>
              </div>
              <span className="text-[10px] text-[#727971] block mt-1">
                C4, E4, G4 &bull; Redução imediata de dispersão
              </span>
            </button>

            <button
              onClick={() =>
                updatePrescription({
                  escala: 'Pentatônica Maior',
                  numero_notas: 5,
                })
              }
              className={`p-2.5 rounded-2xl text-left border transition-all ${
                prescription.escala === 'Pentatônica Maior'
                  ? 'bg-[#7CA787] text-white border-[#3E674B] shadow-sm font-semibold'
                  : 'bg-[#F2EFEB] text-[#2E2820] border-[#E0D9D1] hover:bg-[#EAE6E0]'
              }`}
            >
              <strong className="font-lexend text-xs block">Pentatônica Maior</strong>
              <span
                className={`text-[10px] block mt-0.5 ${
                  prescription.escala === 'Pentatônica Maior' ? 'text-white/80' : 'text-[#727971]'
                }`}
              >
                5 Notas &bull; Exploração motora livre
              </span>
            </button>

            <button
              onClick={() =>
                updatePrescription({
                  escala: 'Dórico Suave',
                  numero_notas: 5,
                })
              }
              className={`p-2.5 rounded-2xl text-left border transition-all ${
                prescription.escala === 'Dórico Suave'
                  ? 'bg-[#7CA787] text-white border-[#3E674B] shadow-sm font-semibold'
                  : 'bg-[#F2EFEB] text-[#2E2820] border-[#E0D9D1] hover:bg-[#EAE6E0]'
              }`}
            >
              <strong className="font-lexend text-xs block">Dórico Suave</strong>
              <span
                className={`text-[10px] block mt-0.5 ${
                  prescription.escala === 'Dórico Suave' ? 'text-white/80' : 'text-[#727971]'
                }`}
              >
                5 Notas &bull; Foco reflexivo
              </span>
            </button>
          </div>
        </div>

        {/* 2. Cadência / Andamento Musical (BPM) */}
        <div className="mb-4 p-4 rounded-2xl bg-[#F2EFEB] border border-[#E0D9D1]">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-lexend font-bold text-[#1E1B17] flex items-center gap-2">
              <Clock className="w-4 h-4 text-[#3E674B]" />
              2. Cadência / Andamento Musical (BPM)
            </span>
            <span className="font-lexend font-bold text-xl text-[#3E674B]">
              {prescription.bpm} BPM
            </span>
          </div>

          <p className="text-[11px] text-[#727971] mb-3">
            Ajuste fino de andamento com sincronização instantânea no tablet do paciente.
          </p>

          <div className="flex items-center gap-2 mb-3">
            <button
              onClick={() => updatePrescription({ bpm: Math.max(45, prescription.bpm - 5) })}
              className="px-2 py-1 bg-white border border-[#D8CEBF] rounded-lg text-xs font-bold font-lexend text-[#414942] hover:bg-[#FAF5EE]"
            >
              -5
            </button>
            <button
              onClick={() => updatePrescription({ bpm: Math.max(45, prescription.bpm - 1) })}
              className="px-2 py-1 bg-white border border-[#D8CEBF] rounded-lg text-xs font-bold font-lexend text-[#414942] hover:bg-[#FAF5EE]"
            >
              -1
            </button>
            <input
              type="range"
              min={45}
              max={105}
              step={1}
              value={prescription.bpm}
              onChange={(e) => updatePrescription({ bpm: parseInt(e.target.value) })}
              className="flex-1 accent-[#3E674B] cursor-pointer h-2 bg-[#D8CEBF] rounded-md"
            />
            <button
              onClick={() => updatePrescription({ bpm: Math.min(105, prescription.bpm + 1) })}
              className="px-2 py-1 bg-white border border-[#D8CEBF] rounded-lg text-xs font-bold font-lexend text-[#414942] hover:bg-[#FAF5EE]"
            >
              +1
            </button>
            <button
              onClick={() => updatePrescription({ bpm: Math.min(105, prescription.bpm + 5) })}
              className="px-2 py-1 bg-white border border-[#D8CEBF] rounded-lg text-xs font-bold font-lexend text-[#414942] hover:bg-[#FAF5EE]"
            >
              +5
            </button>
          </div>

          <div className="flex flex-wrap gap-1.5 text-[10px]">
            {[52, 60, 64, 72, 82].map((bpmVal) => (
              <button
                key={bpmVal}
                onClick={() => updatePrescription({ bpm: bpmVal })}
                className={`px-2.5 py-1 rounded-lg font-lexend font-medium transition-all ${
                  prescription.bpm === bpmVal
                    ? 'bg-[#3E674B] text-white font-bold'
                    : 'bg-white text-[#554E45] border border-[#D8CEBF] hover:bg-[#FAF5EE]'
                }`}
              >
                {bpmVal} BPM {bpmVal === 64 ? '(Lucas)' : ''}
              </button>
            ))}
          </div>
        </div>

        {/* 3. Alternância de Timbres dos Instrumentos */}
        <div className="mb-4">
          <div className="flex items-center justify-between mb-2">
            <label className="text-xs font-lexend font-bold text-[#1E1B17]">
              3. Alternância de Timbre dos Instrumentos
            </label>
            <span className="text-[10px] text-[#665493] font-semibold">
              Ativo: {prescription.timbre_global}
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mb-3">
            {[
              { nome: 'Madeira Macia', label: '🪵 Madeira (Marimba)', desc: 'Ressonância suave' },
              { nome: 'Flauta Doce', label: '🪈 Flauta Doce', desc: 'Zero transiente / sopro' },
              { nome: 'Percussão Suave', label: '🥁 Percussão (Kalimba)', desc: 'Toque tátil nítido' },
              { nome: 'Gotas de Água', label: '💧 Gotas de Água', desc: 'Relaxamento vagal' },
              { nome: 'Sinos Tibetanos', label: '🔔 Sinos Tibetanos', desc: 'Harmônicos filtrados' },
            ].map((t) => (
              <button
                key={t.nome}
                onClick={() => {
                  updatePrescription({ timbre_global: t.nome as any });
                  auditionPad(0, t.nome);
                }}
                className={`p-2.5 rounded-xl text-left border transition-all ${
                  prescription.timbre_global === t.nome
                    ? 'bg-[#EAF3EC] border-[#3E674B] text-[#21432D] shadow-xs font-semibold'
                    : 'bg-[#FAF3EB] border-[#D8CEBF] text-[#2E2820] hover:bg-white'
                }`}
              >
                <strong className="font-lexend text-xs block">{t.label}</strong>
                <span className="text-[10px] text-[#727971] block mt-0.5">{t.desc}</span>
              </button>
            ))}
          </div>

          <div className="p-2.5 rounded-xl bg-[#F2EFEB] flex items-center justify-between gap-2">
            <span className="text-[10px] font-lexend font-bold text-[#414942]">Pré-escuta:</span>
            <div className="flex items-center gap-1.5 flex-1">
              {[0, 1, 2, 3, 4].map((noteIdx) => (
                <button
                  key={noteIdx}
                  onClick={() => auditionPad(noteIdx)}
                  className="flex-1 py-1.5 rounded-lg bg-white border border-[#D8CEBF] text-[10px] font-lexend font-semibold text-[#2E2820] hover:bg-[#EAF3EC] active:scale-95"
                  title={`Testar nota ${noteIdx + 1}`}
                >
                  Nota {noteIdx + 1}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* 4. Safety Constraints & Anti-Sobressalto */}
        <div className="space-y-2 mb-4">
          <div className="space-y-1">
            <label className="flex items-center gap-2.5 text-xs text-[#2E2820] cursor-pointer select-none min-h-[44px]">
              <input
                type="checkbox"
                checked={prescription.limiter_65dba}
                onChange={(e) => updatePrescription({ limiter_65dba: e.target.checked })}
                className="rounded accent-[#3E674B] w-4 h-4"
              />
              <span className="font-lexend font-semibold">
                Teto Limiter digital de referência (65 dBA — Anti-Sobrecarga Sensorial)
              </span>
            </label>
            <p className="text-[11px] text-[#554E45] pl-6 leading-relaxed">
              Aviso acústico: o limitador atua apenas no ganho digital; o volume real emitido depende do aparelho, do volume do sistema e do fone de ouvido utilizado.
            </p>
          </div>

          <label className="flex items-center gap-2.5 text-xs text-[#2E2820] cursor-pointer select-none">
            <input
              type="checkbox"
              checked={prescription.ataque_suave_anti_sobressalto}
              onChange={(e) =>
                updatePrescription({ ataque_suave_anti_sobressalto: e.target.checked })
              }
              className="rounded accent-[#3E674B] w-4 h-4"
            />
            <span className="font-lexend font-semibold">
              Ataque Suave Anti-Sobressalto (Rampa exponencial ≥60ms)
            </span>
          </label>
        </div>
      </div>

      {/* Sync Button */}
      <div className="mt-5 pt-3 border-t border-[#E8E1DA]">
        <button
          onClick={onSyncTablet}
          className="w-full py-3 rounded-2xl bg-[#3E674B] text-white font-lexend text-xs font-bold hover:bg-[#34573F] transition-all shadow-md flex items-center justify-center gap-2"
        >
          <Zap className="w-4 h-4 text-[#A5D1AF]" />
          <span>Salvar e Atualizar Tablet de Lucas</span>
        </button>
      </div>
    </div>
  </div>
);
