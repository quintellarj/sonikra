import React from 'react';
import { Search, X, Play } from 'lucide-react';
import { THERAPEUTIC_TONES_CATALOG, TherapeuticToneItem } from '../../data/therapeuticTonesData.ts';

interface ToneSelectorModalProps {
  isOpen: boolean;
  activeTone: TherapeuticToneItem;
  activeTimbreGlobal: string;
  toneSearchTerm: string;
  setToneSearchTerm: (term: string) => void;
  selectedToneCategory: string;
  setSelectedToneCategory: (cat: string) => void;
  filteredTones: TherapeuticToneItem[];
  auditioningToneId: string | null;
  onSelectTone: (tone: TherapeuticToneItem, goToMeadow?: boolean) => void;
  onAuditionTone: (tone: TherapeuticToneItem, e?: React.MouseEvent) => void;
  onOpenFullCatalog: () => void;
  onClose: () => void;
}

export const ToneSelectorModal: React.FC<ToneSelectorModalProps> = ({
  isOpen,
  activeTone,
  activeTimbreGlobal,
  toneSearchTerm,
  setToneSearchTerm,
  selectedToneCategory,
  setSelectedToneCategory,
  filteredTones,
  auditioningToneId,
  onSelectTone,
  onAuditionTone,
  onOpenFullCatalog,
  onClose,
}) => {
  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="tone-modal-title"
      className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 animate-fade-in"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      onKeyDown={(e) => {
        if (e.key === 'Escape') onClose();
      }}
    >
      <div className="bg-[#FAF5EE] border border-[#E8E1DA] rounded-[2.25rem] w-full max-w-xl max-h-[85vh] flex flex-col shadow-2xl overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-[#E8E1DA] flex items-center justify-between bg-white/70">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-[#E4F1FA] border border-[#6CACE4]/40 flex items-center justify-center text-xl text-[#126397] shrink-0">
              🎵
            </div>
            <div>
              <h3 id="tone-modal-title" className="font-lexend font-bold text-sm sm:text-base text-[#1E1B17]">
                Escolher Tom Terapêutico
              </h3>
              <p className="text-[11px] text-[#727971]">
                30 estilos NMT &bull; Ativo: <strong className="text-[#126397]">{activeTone.nome}</strong>
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center bg-[#FAF5EE] hover:bg-[#E8E1DA] text-[#554E45] transition-all cursor-pointer"
            aria-label="Fechar seletor de tons"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-3 sm:p-4 bg-white/40 border-b border-[#E8E1DA] flex flex-col gap-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-[#8C827A] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={toneSearchTerm}
              onChange={(e) => setToneSearchTerm(e.target.value)}
              placeholder="Filtrar por estilo, instrumento ou indicação..."
              className="w-full pl-8 pr-7 py-1.5 rounded-xl bg-white border border-[#E8E1DA] text-xs font-atkinson text-[#1E1B17] placeholder:text-[#8C827A] focus:outline-none focus:ring-2 focus:ring-[#126397]"
            />
            {toneSearchTerm && (
              <button
                onClick={() => setToneSearchTerm('')}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-0.5 text-[#8C827A] hover:text-[#1E1B17]"
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-1 overflow-x-auto pb-0.5 no-scrollbar">
            {[
              { id: 'todos', label: 'Todos (30)' },
              { id: 'foco_cognitivo', label: 'Foco' },
              { id: 'ritmo_motor', label: 'Motor' },
              { id: 'acolhimento_afetivo', label: 'Afetivo' },
              { id: 'relaxamento_vagal', label: 'Vagal' },
              { id: 'estimulacao_ludica', label: 'Lúdico' },
            ].map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedToneCategory(cat.id)}
                className={`px-2.5 py-0.5 rounded-full text-[10px] font-lexend font-semibold shrink-0 transition-all cursor-pointer ${
                  selectedToneCategory === cat.id
                    ? 'bg-[#126397] text-white shadow-2xs'
                    : 'bg-white text-[#635F59] border border-[#E8E1DA] hover:bg-[#F2ECE4]'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        <div className="p-3 sm:p-4 overflow-y-auto flex-1 flex flex-col gap-2">
          {filteredTones.map((tone) => {
            const isSelected = activeTimbreGlobal === tone.timbreAlias;
            const isAuditioning = auditioningToneId === tone.id;

            return (
              <div
                key={tone.id}
                onClick={() => onSelectTone(tone, true)}
                className={`p-3 rounded-2xl border-2 flex items-center justify-between gap-3 transition-all cursor-pointer ${
                  isSelected
                    ? 'border-[#126397] bg-[#EBF4FA] shadow-xs'
                    : 'border-[#E8E1DA] bg-white hover:border-[#6CACE4]/70 hover:bg-[#FAF7F2]'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="text-2xl p-1.5 rounded-xl bg-[#FAF5EE] border border-[#E8E1DA] shrink-0">
                    {tone.emoji}
                  </span>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <h4 className="font-lexend font-bold text-xs sm:text-sm text-[#1E1B17] truncate">
                        {tone.nome}
                      </h4>
                      {isSelected && (
                        <span className="text-[9px] font-bold px-1.5 py-0.2 rounded-full bg-[#126397] text-white">
                          Ativo
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-[#727971] truncate">
                      {tone.estilo} &bull; {tone.bpmIdeal} BPM &bull; {tone.escalaSugerida}
                    </p>
                    <p className="text-[10px] text-[#3E674B] font-medium truncate mt-0.5">
                      {tone.beneficioClinicoNMT}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    onClick={(e) => onAuditionTone(tone, e)}
                    className={`p-2 rounded-xl border transition-all cursor-pointer ${
                      isAuditioning
                        ? 'bg-amber-100 text-amber-900 border-amber-300 animate-pulse'
                        : 'bg-[#FAF5EE] hover:bg-[#E8E1DA] text-[#1E1B17] border-[#E8E1DA]'
                    }`}
                    title="Ouvir amostra"
                    aria-label={`Ouvir amostra de ${tone.nome}`}
                  >
                    <Play className={`w-3.5 h-3.5 ${isAuditioning ? 'text-amber-700' : 'text-[#126397]'}`} />
                  </button>

                  <button
                    onClick={() => onSelectTone(tone, true)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-lexend font-bold transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-[#3E674B] text-white'
                        : 'bg-[#126397] hover:bg-[#0e4f7a] text-white shadow-2xs'
                    }`}
                  >
                    {isSelected ? 'Tocar' : 'Usar'}
                  </button>
                </div>
              </div>
            );
          })}

          {filteredTones.length === 0 && (
            <div className="p-6 text-center text-xs text-[#727971]">
              Nenhum tom encontrado para esta busca.
            </div>
          )}
        </div>

        <div className="p-3 border-t border-[#E8E1DA] bg-white/70 flex items-center justify-between text-[11px] text-[#727971]">
          <span>
            Mostrando {filteredTones.length} de {THERAPEUTIC_TONES_CATALOG.length} estilos
          </span>
          <button
            onClick={onOpenFullCatalog}
            className="text-[#126397] font-bold hover:underline cursor-pointer"
          >
            Abrir Catálogo Completo &rarr;
          </button>
        </div>
      </div>
    </div>
  );
};
