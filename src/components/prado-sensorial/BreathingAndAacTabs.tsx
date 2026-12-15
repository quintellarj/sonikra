import React from 'react';
import { Heart, Music2, Sparkles, Smile } from 'lucide-react';
import { soundEngine } from '../../audio/soundEngine.ts';

interface BreathingRestTabProps {
  breathPhase: 'inspire' | 'segure' | 'expire';
  onReturnToMeadow: () => void;
}

export const BreathingRestTab: React.FC<BreathingRestTabProps> = ({
  breathPhase,
  onReturnToMeadow,
}) => (
  <div className="w-full max-w-lg flex flex-col items-center justify-center gap-5 my-auto z-10 p-6 bg-[#FAF5EE] rounded-[2.5rem] border border-[#E8E1DA] text-center">
    <div className="w-14 h-14 rounded-full bg-[#E2F1E6] border border-[#7CA787]/40 flex items-center justify-center text-[#2E583A] shadow-xs">
      <Heart className="w-7 h-7 animate-pulse text-[#3E674B]" />
    </div>

    <div>
      <span className="text-xs font-lexend font-bold text-[#3E674B] uppercase tracking-wider">
        Pausa Sensorial Neuroceptiva
      </span>
      <h3 className="font-lexend font-bold text-lg text-[#1E1B17] mt-1">
        Momento de Respiração & Acolhimento
      </h3>
      <p className="text-xs text-[#554E45] mt-1.5 max-w-sm mx-auto leading-relaxed">
        Diminua o ritmo. Sem sons fortes, sem telas piscando. Apenas sincronize a sua respiração com o círculo suave abaixo.
      </p>
    </div>

    <div className="relative w-44 h-44 flex items-center justify-center my-3">
      <div
        className={`absolute inset-0 rounded-full transition-all duration-1000 ease-in-out ${
          breathPhase === 'inspire'
            ? 'bg-[#7CA787]/25 scale-110'
            : breathPhase === 'segure'
            ? 'bg-[#6CACE4]/25 scale-105'
            : 'bg-[#B4A0E5]/20 scale-85'
        }`}
      />
      <div
        className={`w-32 h-32 rounded-full border-2 flex flex-col items-center justify-center transition-all duration-1000 ${
          breathPhase === 'inspire'
            ? 'border-[#3E674B] bg-[#E8F3EA]'
            : breathPhase === 'segure'
            ? 'border-[#1B6CA2] bg-[#E4F1FA]'
            : 'border-[#665493] bg-[#EEE8F9]'
        }`}
      >
        <span className="text-xs font-lexend font-bold text-[#1E1B17] capitalize">
          {breathPhase === 'inspire'
            ? 'Inspire...'
            : breathPhase === 'segure'
            ? 'Segure...'
            : 'Expire devagar'}
        </span>
        <span className="text-[10px] text-[#554E45] mt-0.5">Respiração 4-4-6</span>
      </div>
    </div>

    <button
      onClick={onReturnToMeadow}
      className="flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#3E674B] hover:bg-[#34573f] text-white text-xs font-lexend font-bold shadow-sm active:scale-95 transition-all"
    >
      <Music2 className="w-4 h-4" />
      <span>Voltar ao Prado Sensorial</span>
    </button>
  </div>
);

const AAC_CARDS = [
  {
    id: 'feliz',
    rotulo: 'Estou Feliz & Calmo',
    emoji: '😊',
    bg: 'bg-[#E2F1E6]',
    borda: 'border-[#7CA787]',
    texto: 'text-[#21432D]',
    soundPad: 0,
    timbre: 'Madeira Macia',
  },
  {
    id: 'mais_musica',
    rotulo: 'Quero Mais Música',
    emoji: '🎵',
    bg: 'bg-[#E4F1FA]',
    borda: 'border-[#6CACE4]',
    texto: 'text-[#126397]',
    soundPad: 1,
    timbre: 'Gotas de Água',
  },
  {
    id: 'pausa',
    rotulo: 'Pausa / Descansar',
    emoji: '🛑',
    bg: 'bg-[#FEE2E2]',
    borda: 'border-[#F87171]',
    texto: 'text-[#991B1B]',
    soundPad: 3,
    timbre: 'Sinos Tibetanos',
  },
  {
    id: 'agua',
    rotulo: 'Quero Beber Água',
    emoji: '💧',
    bg: 'bg-[#E0F2FE]',
    borda: 'border-[#38BDF8]',
    texto: 'text-[#0369A1]',
    soundPad: 1,
    timbre: 'Gotas de Água',
  },
  {
    id: 'barulho_alto',
    rotulo: 'Está Muito Alto',
    emoji: '👂',
    bg: 'bg-[#FEF3C7]',
    borda: 'border-[#FBBF24]',
    texto: 'text-[#92400E]',
    soundPad: 3,
    timbre: 'Flauta Doce',
  },
  {
    id: 'abraco',
    rotulo: 'Quero um Abraço',
    emoji: '🫂',
    bg: 'bg-[#F3E8FF]',
    borda: 'border-[#C084FC]',
    texto: 'text-[#6B21A8]',
    soundPad: 19,
    timbre: 'Madeira Macia',
  },
] as const;

export const AacCommunicatorTab: React.FC = () => (
  <div className="w-full max-w-xl flex flex-col gap-4 my-auto z-10 animate-fade-in">
    <div className="p-4 rounded-3xl bg-linear-to-r from-[#E2F1E6] via-[#F0F8F2] to-[#FAF5EE] border-2 border-[#7CA787]/50 shadow-sm flex items-center justify-between">
      <div className="flex items-center gap-3">
        <div className="w-12 h-12 rounded-2xl bg-[#3E674B] text-white flex items-center justify-center text-2xl shadow-inner animate-bounce">
          🌱
        </div>
        <div>
          <span className="text-[10px] font-lexend font-bold uppercase tracking-wider text-[#21432D] bg-white/80 px-2 py-0.5 rounded-full border border-[#7CA787]/30">
            14 Dias Seguidos • Broto em floração
          </span>
          <h3 className="font-lexend font-bold text-base text-[#1E1B17] mt-1">
            Você tocou por 8 minutos hoje!
          </h3>
          <p className="text-xs text-[#3E674B] font-medium">
            Parabéns! Sua constância musical está florescendo.
          </p>
        </div>
      </div>

      <button
        onClick={() => {
          soundEngine.playPad(2, 'Sinos Tibetanos');
          if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
            try {
              navigator.vibrate([30, 50, 30]);
            } catch {}
          }
        }}
        className="p-2.5 rounded-2xl bg-white text-[#3E674B] hover:bg-[#E2F1E6] border border-[#7CA787]/40 shadow-xs active:scale-95 transition-all text-center shrink-0"
        title="Celebrar conquista com som de sino"
      >
        <Sparkles className="w-5 h-5 mx-auto" />
        <span className="text-[9px] font-bold block mt-0.5">Celebrar</span>
      </button>
    </div>

    <div className="bg-[#FAF5EE] rounded-[2.25rem] p-4 sm:p-5 border border-[#E8E1DA] tactile-card">
      <div className="flex items-center justify-between mb-3">
        <div>
          <span className="text-xs font-lexend font-bold text-[#1E1B17] flex items-center gap-1.5">
            <Smile className="w-4 h-4 text-[#3E674B]" />
            <span>Eu Quero Comunicar (Prancha Visual Tátil)</span>
          </span>
          <p className="text-[11px] text-[#727971]">
            Toque para expressar sentimentos ou necessidades com som e feedback.
          </p>
        </div>
        <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-white text-[#3E674B] border border-[#7CA787]/30 font-bold">
          CAA / PECS
        </span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {AAC_CARDS.map((card) => (
          <button
            key={card.id}
            onClick={() => {
              soundEngine.playPad(card.soundPad, card.timbre as any);
              if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
                try {
                  navigator.vibrate(60);
                } catch {}
              }
            }}
            className={`p-4 rounded-2xl border-2 transition-all flex flex-col items-center justify-center text-center gap-2 active:scale-95 shadow-xs hover:shadow-md ${card.bg} ${card.borda}`}
          >
            <span className="text-3xl sm:text-4xl">{card.emoji}</span>
            <strong className={`font-lexend text-xs font-bold ${card.texto}`}>{card.rotulo}</strong>
          </button>
        ))}
      </div>
    </div>
  </div>
);
