import React, { useState, useRef, useEffect, useMemo } from 'react';
import { useClinical } from '../context/ClinicalContext.tsx';
import { useAuth } from '../context/AuthContext.tsx';
import { soundEngine } from '../audio/soundEngine.ts';
import { THERAPEUTIC_TONES_CATALOG, TherapeuticToneItem } from '../data/therapeuticTonesData.ts';
import { TimbreFamily } from '../types/clinical.ts';
import {
  Lock,
  Volume2,
  VolumeX,
  Sparkles,
  Droplet,
  Sun,
  Star,
  Music2,
  Bell,
  Heart,
  Music,
  Wind,
  Waves,
  Feather,
  Flame,
  Gem,
  CheckCircle2,
  Fish,
  CloudRain,
  Mountain,
  Trees,
  TreePine,
  HeartPulse,
  Play,
  RotateCcw,
  Info,
  Smile,
  MessageSquare,
  AlertOctagon,
  Search,
  Check,
  X,
  SlidersHorizontal,
  Headphones,
  Filter,
} from 'lucide-react';

interface PadFeedback {
  padName: string;
  latencyMs: number;
  offsetMs: number;
}

interface SensoryPadItem {
  id: number;
  nome: string;
  timbreLabel: string;
  descricaoTerapeutica: string;
  bgClass: string;
  borderClass: string;
  activeBgClass: string;
  textColorClass: string;
  subtextColorClass: string;
  iconBgClass: string;
  iconColorClass: string;
  icon: React.ComponentType<{ className?: string }>;
  colecao: 'jardim' | 'santuario' | 'bosque' | 'aurora';
}

const ALL_20_PADS: SensoryPadItem[] = [
  // 🌿 COLEÇÃO 1: JARDIM SENSORIAL (Pads 0-4) - Aterramento e Reconhecimento
  {
    id: 0,
    nome: 'Folha de Sálvia',
    timbreLabel: 'Madeira Suave',
    descricaoTerapeutica: 'Marimba orgânica com harmônicos amortecidos e ataque aveludado',
    bgClass: 'bg-[#E2F1E6]',
    borderClass: 'border-[#7CA787]/40',
    activeBgClass: 'bg-[#D5EAD9]',
    textColorClass: 'text-[#1E3B27]',
    subtextColorClass: 'text-[#3E674B]',
    iconBgClass: 'bg-[#7CA787]/25',
    iconColorClass: 'text-[#2E583A]',
    icon: Sparkles,
    colecao: 'jardim',
  },
  {
    id: 1,
    nome: 'Gota de Chuva',
    timbreLabel: 'Água Clara',
    descricaoTerapeutica: 'Gotícula líquida suave com ativação parassimpática',
    bgClass: 'bg-[#E4F1FA]',
    borderClass: 'border-[#6CACE4]/40',
    activeBgClass: 'bg-[#D3E8F5]',
    textColorClass: 'text-[#104369]',
    subtextColorClass: 'text-[#1B6CA2]',
    iconBgClass: 'bg-[#6CACE4]/25',
    iconColorClass: 'text-[#126397]',
    icon: Droplet,
    colecao: 'jardim',
  },
  {
    id: 2,
    nome: 'Luz Estelar',
    timbreLabel: 'Harpa Suave',
    descricaoTerapeutica: 'Ressonância dedilhada sem transientes agudos',
    bgClass: 'bg-[#EEE8F9]',
    borderClass: 'border-[#B4A0E5]/40',
    activeBgClass: 'bg-[#E3DAF4]',
    textColorClass: 'text-[#3F2E64]',
    subtextColorClass: 'text-[#665493]',
    iconBgClass: 'bg-[#B4A0E5]/25',
    iconColorClass: 'text-[#584485]',
    icon: Star,
    colecao: 'jardim',
  },
  {
    id: 3,
    nome: 'Raio de Sol',
    timbreLabel: 'Sino Acolhedor',
    descricaoTerapeutica: 'Chime solar suave filtrado para hipersensibilidade auditiva',
    bgClass: 'bg-[#FDF4E5]',
    borderClass: 'border-[#E2A752]/40',
    activeBgClass: 'bg-[#F9E8CF]',
    textColorClass: 'text-[#6E460B]',
    subtextColorClass: 'text-[#9A6517]',
    iconBgClass: 'bg-[#E2A752]/25',
    iconColorClass: 'text-[#9A6517]',
    icon: Sun,
    colecao: 'jardim',
  },
  {
    id: 4,
    nome: 'Pedra de Rio',
    timbreLabel: 'Cerâmica Térmica',
    descricaoTerapeutica: 'Toque de aterramento proprioceptivo e grave acolhedor',
    bgClass: 'bg-[#F4EDE5]',
    borderClass: 'border-[#D8CEBF]/50',
    activeBgClass: 'bg-[#EAE0D6]',
    textColorClass: 'text-[#2E2820]',
    subtextColorClass: 'text-[#6B645A]',
    iconBgClass: 'bg-[#E2D8CC]',
    iconColorClass: 'text-[#554E45]',
    icon: Bell,
    colecao: 'jardim',
  },

  // 🌸 COLEÇÃO 2: SANTUÁRIO HARMÔNICO (Pads 5-9) - Respiração e Conforto
  {
    id: 5,
    nome: 'Brisa da Tarde',
    timbreLabel: 'Sopro de Bambu',
    descricaoTerapeutica: 'Flauta etérea contínua sem transientes de impacto',
    bgClass: 'bg-[#E0F4F2]',
    borderClass: 'border-[#56B4A8]/45',
    activeBgClass: 'bg-[#CEEEEB]',
    textColorClass: 'text-[#114B44]',
    subtextColorClass: 'text-[#1F6E64]',
    iconBgClass: 'bg-[#56B4A8]/25',
    iconColorClass: 'text-[#185A51]',
    icon: Wind,
    colecao: 'santuario',
  },
  {
    id: 6,
    nome: 'Tambor Oceânico',
    timbreLabel: 'Handpan Lunar',
    descricaoTerapeutica: 'Pulsação rítmica grave de tambor d\'água aconchegante',
    bgClass: 'bg-[#E8EDF9]',
    borderClass: 'border-[#7C95D4]/45',
    activeBgClass: 'bg-[#D9E3F7]',
    textColorClass: 'text-[#22356B]',
    subtextColorClass: 'text-[#395096]',
    iconBgClass: 'bg-[#7C95D4]/25',
    iconColorClass: 'text-[#293F7F]',
    icon: Waves,
    colecao: 'santuario',
  },
  {
    id: 7,
    nome: 'Canto dos Pássaros',
    timbreLabel: 'Pios da Floresta',
    descricaoTerapeutica: 'Gorjeio melodioso em intervalo consonante de quinta justa',
    bgClass: 'bg-[#FDECE6]',
    borderClass: 'border-[#E5957C]/45',
    activeBgClass: 'bg-[#F9DCD2]',
    textColorClass: 'text-[#692C1A]',
    subtextColorClass: 'text-[#9A4A33]',
    iconBgClass: 'bg-[#E5957C]/25',
    iconColorClass: 'text-[#873A24]',
    icon: Feather,
    colecao: 'santuario',
  },
  {
    id: 8,
    nome: 'Chama Serena',
    timbreLabel: 'Crepitar & Vibração',
    descricaoTerapeutica: 'Calor acústico e vibração profunda de violoncelo acolhedor',
    bgClass: 'bg-[#FDF0EA]',
    borderClass: 'border-[#E08A6C]/45',
    activeBgClass: 'bg-[#F9DFD4]',
    textColorClass: 'text-[#6B2C13]',
    subtextColorClass: 'text-[#A04A26]',
    iconBgClass: 'bg-[#E08A6C]/25',
    iconColorClass: 'text-[#8C3B18]',
    icon: Flame,
    colecao: 'santuario',
  },
  {
    id: 9,
    nome: 'Cristal de Quartzo',
    timbreLabel: 'Tigela Tibetana',
    descricaoTerapeutica: 'Ressonância cristalina pura com suave batimento binaural',
    bgClass: 'bg-[#F7EEF8]',
    borderClass: 'border-[#C68CCB]/45',
    activeBgClass: 'bg-[#EFDCF1]',
    textColorClass: 'text-[#4E1E55]',
    subtextColorClass: 'text-[#7D3886]',
    iconBgClass: 'bg-[#C68CCB]/25',
    iconColorClass: 'text-[#682771]',
    icon: Gem,
    colecao: 'santuario',
  },

  // 🌲 COLEÇÃO 3: BOSQUE TERAPÊUTICO (Pads 10-14) - Novos Sons
  {
    id: 10,
    nome: 'Canto das Baleias',
    timbreLabel: 'Ressonância Oceânica',
    descricaoTerapeutica: 'Infrassom e glissando fluido subaquático para desaceleração sensorial profunda',
    bgClass: 'bg-[#E1F2F7]',
    borderClass: 'border-[#4A9FB8]/45',
    activeBgClass: 'bg-[#CEEAF1]',
    textColorClass: 'text-[#0E4251]',
    subtextColorClass: 'text-[#18647A]',
    iconBgClass: 'bg-[#4A9FB8]/25',
    iconColorClass: 'text-[#14576B]',
    icon: Fish,
    colecao: 'bosque',
  },
  {
    id: 11,
    nome: 'Chuva na Floresta',
    timbreLabel: 'Gotículas Florestais',
    descricaoTerapeutica: 'Gotículas estocásticas com filtragem verde, reduzindo ruído mental',
    bgClass: 'bg-[#EAF3EB]',
    borderClass: 'border-[#6CA87D]/45',
    activeBgClass: 'bg-[#D8ECDB]',
    textColorClass: 'text-[#184223]',
    subtextColorClass: 'text-[#2D663C]',
    iconBgClass: 'bg-[#6CA87D]/25',
    iconColorClass: 'text-[#245831]',
    icon: CloudRain,
    colecao: 'bosque',
  },
  {
    id: 12,
    nome: 'Flauta dos Andes',
    timbreLabel: 'Quena de Cedro',
    descricaoTerapeutica: 'Sopro de madeira orgânica para sincronização e cadência respiratória',
    bgClass: 'bg-[#FAF0E6]',
    borderClass: 'border-[#C48C63]/45',
    activeBgClass: 'bg-[#F5E2D0]',
    textColorClass: 'text-[#543015]',
    subtextColorClass: 'text-[#7E4C26]',
    iconBgClass: 'bg-[#C48C63]/25',
    iconColorClass: 'text-[#6C3E1B]',
    icon: Mountain,
    colecao: 'bosque',
  },
  {
    id: 13,
    nome: 'Kalimba Celestial',
    timbreLabel: 'Cabaça & Lâminas',
    descricaoTerapeutica: 'Timbres percussivos doces com estimulação e coordenação bimanual',
    bgClass: 'bg-[#F2EDF8]',
    borderClass: 'border-[#9E81D4]/45',
    activeBgClass: 'bg-[#E5DBF3]',
    textColorClass: 'text-[#3B2564]',
    subtextColorClass: 'text-[#5F409C]',
    iconBgClass: 'bg-[#9E81D4]/25',
    iconColorClass: 'text-[#4E3185]',
    icon: Music,
    colecao: 'bosque',
  },
  {
    id: 14,
    nome: 'Vento nos Pinheiros',
    timbreLabel: 'Sussurro Arbóreo',
    descricaoTerapeutica: 'Envelopamento acústico aveludado gerando segurança neuroceptiva',
    bgClass: 'bg-[#EBF1EB]',
    borderClass: 'border-[#749B74]/45',
    activeBgClass: 'bg-[#DCE8DC]',
    textColorClass: 'text-[#1C3A1C]',
    subtextColorClass: 'text-[#356135]',
    iconBgClass: 'bg-[#749B74]/25',
    iconColorClass: 'text-[#2B522B]',
    icon: Trees,
    colecao: 'bosque',
  },

  // ✨ COLEÇÃO 4: AURORA & ESTIMULAÇÃO VAGAL (432Hz) (Pads 15-19) - Apoio à Autorregulação
  {
    id: 15,
    nome: 'Campânula de Bambu',
    timbreLabel: 'Bambu Oco',
    descricaoTerapeutica: 'Percussão natural sem ressonâncias metálicas para modulação do tônus muscular',
    bgClass: 'bg-[#F5F2E6]',
    borderClass: 'border-[#B8A663]/45',
    activeBgClass: 'bg-[#ECE7D2]',
    textColorClass: 'text-[#473E18]',
    subtextColorClass: 'text-[#70642C]',
    iconBgClass: 'bg-[#B8A663]/25',
    iconColorClass: 'text-[#5E5321]',
    icon: TreePine,
    colecao: 'aurora',
  },
  {
    id: 16,
    nome: "Harpa D'Água",
    timbreLabel: 'Glissando Fluido',
    descricaoTerapeutica: 'Gotas em cascata pentatônica para suavizar transições e dispersar tensão',
    bgClass: 'bg-[#E6F4F5]',
    borderClass: 'border-[#5FB8BE]/45',
    activeBgClass: 'bg-[#D3EEF0]',
    textColorClass: 'text-[#13494D]',
    subtextColorClass: 'text-[#207077]',
    iconBgClass: 'bg-[#5FB8BE]/25',
    iconColorClass: 'text-[#175C62]',
    icon: Waves,
    colecao: 'aurora',
  },
  {
    id: 17,
    nome: 'Tigela de Quartzo 432Hz',
    timbreLabel: 'Batimento Alfa 8Hz',
    descricaoTerapeutica: 'Frequência pura 432 Hz com batimento de 8 Hz para estímulo do nervo vago',
    bgClass: 'bg-[#F6EEF5]',
    borderClass: 'border-[#BD7CB2]/45',
    activeBgClass: 'bg-[#F0DDEE]',
    textColorClass: 'text-[#4A1D42]',
    subtextColorClass: 'text-[#79366E]',
    iconBgClass: 'bg-[#BD7CB2]/25',
    iconColorClass: 'text-[#64265A]',
    icon: Gem,
    colecao: 'aurora',
  },
  {
    id: 18,
    nome: 'Marimba de Vidro',
    timbreLabel: 'Vidro Aveludado',
    descricaoTerapeutica: 'Ataque cristalino filtrado e macio que estimula a prontidão e atenção alerta',
    bgClass: 'bg-[#EBF7F2]',
    borderClass: 'border-[#69C1A0]/45',
    activeBgClass: 'bg-[#D7F2E7]',
    textColorClass: 'text-[#124935]',
    subtextColorClass: 'text-[#207254]',
    iconBgClass: 'bg-[#69C1A0]/25',
    iconColorClass: 'text-[#175B43]',
    icon: Sparkles,
    colecao: 'aurora',
  },
  {
    id: 19,
    nome: 'Canção de Ninar & Pulso',
    timbreLabel: 'Pulso Materno 60BPM',
    descricaoTerapeutica: 'Batimento cardíaco de repouso (60 BPM) e caixinha de música suave para aconchego',
    bgClass: 'bg-[#FDF0EE]',
    borderClass: 'border-[#E28E82]/45',
    activeBgClass: 'bg-[#F9DDD8]',
    textColorClass: 'text-[#5E261E]',
    subtextColorClass: 'text-[#944336]',
    iconBgClass: 'bg-[#E28E82]/25',
    iconColorClass: 'text-[#7B3227]',
    icon: HeartPulse,
    colecao: 'aurora',
  },
];

export const PradoSensorial: React.FC = () => {
  const {
    setActiveView,
    prescription,
    updatePrescription,
    recordTouchTelemetry,
    isMetronomePulsing,
    emergencyMute,
    toggleEmergencyMute,
    activeTabPrado,
    setActiveTabPrado,
  } = useClinical();

  const { currentUser, setIsLoginModalOpen } = useAuth();

  const [activePad, setActivePad] = useState<number | null>(null);
  const [selectedColecao, setSelectedColecao] = useState<'jardim' | 'santuario' | 'bosque' | 'aurora' | 'todos'>('jardim');
  const [lastFeedback, setLastFeedback] = useState<PadFeedback | null>(null);
  const [exitHoldProgress, setExitHoldProgress] = useState<number>(0);
  const [breathPhase, setBreathPhase] = useState<'inspire' | 'segure' | 'expire'>('inspire');
  const holdIntervalRef = useRef<number | null>(null);

  // Estados dos 30 Tons Terapêuticos
  const [playWithToneStyle, setPlayWithToneStyle] = useState<boolean>(true);
  const [isToneModalOpen, setIsToneModalOpen] = useState<boolean>(false);
  const [toneSearchTerm, setToneSearchTerm] = useState<string>('');
  const [selectedToneCategory, setSelectedToneCategory] = useState<string>('todos');
  const [auditioningToneId, setAuditioningToneId] = useState<string | null>(null);

  // Tom terapêutico ativo
  const activeTone = useMemo(() => {
    return (
      THERAPEUTIC_TONES_CATALOG.find((t) => t.timbreAlias === prescription.timbre_global) ||
      THERAPEUTIC_TONES_CATALOG[0]
    );
  }, [prescription.timbre_global]);

  // Filtro de tons
  const filteredTones = useMemo(() => {
    return THERAPEUTIC_TONES_CATALOG.filter((tone) => {
      const matchesSearch =
        toneSearchTerm.trim() === '' ||
        tone.nome.toLowerCase().includes(toneSearchTerm.toLowerCase()) ||
        tone.estilo.toLowerCase().includes(toneSearchTerm.toLowerCase()) ||
        tone.indicacaoPaciente.toLowerCase().includes(toneSearchTerm.toLowerCase()) ||
        tone.descricaoAuditiva.toLowerCase().includes(toneSearchTerm.toLowerCase()) ||
        tone.tagDestaque.toLowerCase().includes(toneSearchTerm.toLowerCase());

      const matchesCat =
        selectedToneCategory === 'todos' || tone.categoria === selectedToneCategory;

      return matchesSearch && matchesCat;
    });
  }, [toneSearchTerm, selectedToneCategory]);

  // Manipulador para aplicar tom terapêutico
  const handleSelectTone = (tone: TherapeuticToneItem, goToMeadow: boolean = false) => {
    updatePrescription({
      timbre_global: tone.timbreAlias as TimbreFamily,
      bpm: tone.bpmIdeal || prescription.bpm,
      escala: (tone.escalaSugerida as any) || prescription.escala,
    });
    setAuditioningToneId(tone.id);
    soundEngine.playPad(0, tone.timbreAlias);

    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      try {
        navigator.vibrate(40);
      } catch (e) {}
    }

    setTimeout(() => {
      setAuditioningToneId((curr) => (curr === tone.id ? null : curr));
    }, 1200);

    if (goToMeadow) {
      setActiveTabPrado('tocar');
      setIsToneModalOpen(false);
    }
  };

  // Manipulador para testar audição do tom sem necessariamente mudar o prescription
  const handleAuditionTone = (tone: TherapeuticToneItem, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setAuditioningToneId(tone.id);
    soundEngine.playPad(0, tone.timbreAlias);

    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      try {
        navigator.vibrate(30);
      } catch (e) {}
    }

    setTimeout(() => {
      setAuditioningToneId((curr) => (curr === tone.id ? null : curr));
    }, 1200);
  };

  // Sound and telemetry on pad press with haptic vibration feedback
  const handlePadPress = (padIndex: number, padName: string, timbre?: string) => {
    setActivePad(padIndex);
    const soundTimbre = playWithToneStyle
      ? prescription.timbre_global
      : timbre || prescription.timbre_global;
    soundEngine.playPad(padIndex, soundTimbre);
    
    // Feedback tátil com Web Vibration API
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      try {
        navigator.vibrate(35);
      } catch (e) {
        // Silently fallback if device does not support vibration
      }
    }

    const point = recordTouchTelemetry(padName);
    setLastFeedback({
      padName,
      latencyMs: point.latencia_ms,
      offsetMs: point.offset_ritmico_ms,
    });

    setTimeout(() => {
      setActivePad((current) => (current === padIndex ? null : current));
    }, 280);
  };

  // Immediate accessible exit for keyboard / switch access (Escape key or single-action assist)
  const triggerAccessibleExit = () => {
    if (!currentUser || currentUser.role === 'aluno') {
      setActiveView('landing');
    } else if (currentUser.role === 'tutor') {
      setActiveView('family');
    } else {
      setActiveView('clinical');
    }
  };

  // Hold to exit handler for patient safety
  const startHoldExit = () => {
    let progress = 0;
    setExitHoldProgress(0);
    holdIntervalRef.current = window.setInterval(() => {
      progress += 10;
      setExitHoldProgress(progress);
      if (progress >= 100) {
        if (holdIntervalRef.current) clearInterval(holdIntervalRef.current);
        triggerAccessibleExit();
      }
    }, 80);
  };

  const cancelHoldExit = () => {
    if (holdIntervalRef.current) {
      clearInterval(holdIntervalRef.current);
      holdIntervalRef.current = null;
    }
    setExitHoldProgress(0);
  };

  useEffect(() => {
    return () => {
      if (holdIntervalRef.current) clearInterval(holdIntervalRef.current);
    };
  }, []);

  // Guided breathing cycle for sensory rest tab
  useEffect(() => {
    if (activeTabPrado !== 'descanso') return;
    const interval = window.setInterval(() => {
      setBreathPhase((prev) => {
        if (prev === 'inspire') return 'segure';
        if (prev === 'segure') return 'expire';
        return 'inspire';
      });
    }, 3800);
    return () => clearInterval(interval);
  }, [activeTabPrado]);

  const visiblePads =
    selectedColecao === 'todos'
      ? ALL_20_PADS
      : ALL_20_PADS.filter((p) => p.colecao === selectedColecao);

  return (
    <div className="min-h-screen bg-[#FFF8F1] flex flex-col items-center justify-between p-3 sm:p-6 font-atkinson relative overflow-hidden">
      {/* Background soft ambient glowing circles */}
      <div className="absolute top-10 left-10 w-96 h-96 bg-[#7CA787]/8 rounded-full blur-3xl pointer-events-none" aria-hidden="true" />
      <div className="absolute bottom-10 right-10 w-96 h-96 bg-[#6CACE4]/8 rounded-full blur-3xl pointer-events-none" aria-hidden="true" />

      {/* Top Bar matching Resonare Sanctuary */}
      <div className="w-full max-w-xl flex items-center justify-between pt-1 pb-3 z-10">
        {/* Hold to Exit Button with Keyboard & Switch Alternative (WCAG 2.1.1, 2.5.1) */}
        <button
          onMouseDown={startHoldExit}
          onMouseUp={cancelHoldExit}
          onTouchStart={startHoldExit}
          onTouchEnd={cancelHoldExit}
          onKeyDown={(e) => {
            if (e.key === 'Escape') {
              triggerAccessibleExit();
            } else if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              startHoldExit();
            }
          }}
          onKeyUp={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              cancelHoldExit();
            }
          }}
          aria-label={
            exitHoldProgress > 0
              ? `Saindo da sessão: ${exitHoldProgress}%. Mantenha pressionado ou aperte Escape para sair imediatamente`
              : 'Segure para sair da sessão, ou pressione a tecla Escape para sair imediatamente'
          }
          className="relative overflow-hidden flex items-center gap-2 px-4 py-2 rounded-full bg-[#FAF3EB] border border-[#D8CEBF] text-[#2E2820] font-lexend text-xs font-semibold shadow-xs active:scale-95 transition-transform focus:outline-none focus:ring-2 focus:ring-[#3E674B] cursor-pointer"
        >
          <div
            className="absolute left-0 top-0 bottom-0 bg-[#7CA787]/35 transition-all duration-75"
            style={{ width: `${exitHoldProgress}%` }}
            aria-hidden="true"
          />
          <Lock className="w-3.5 h-3.5 text-[#3E674B]" aria-hidden="true" />
          <span className="relative z-10 font-bold">
            {exitHoldProgress > 0 ? `Saindo ${exitHoldProgress}%` : 'Segure para Sair (Esc)'}
          </span>
          <span role="status" aria-live="polite" className="sr-only">
            {exitHoldProgress > 0 ? `Progresso para sair da sessão: ${exitHoldProgress} por cento` : ''}
          </span>
        </button>

        {/* Center Title & Interactive Badge com Tom Ativo */}
        <div className="flex flex-col items-center">
          <span className="font-lexend font-bold text-sm sm:text-base text-[#1E1B17] tracking-tight">
            Prado Sensorial
          </span>
          <button
            onClick={() => setIsToneModalOpen(true)}
            className="text-[10px] font-semibold text-[#126397] bg-[#E4F1FA] hover:bg-[#D4EBF8] px-2.5 py-0.5 rounded-full border border-[#6CACE4]/40 mt-0.5 flex items-center gap-1.5 transition-all shadow-2xs active:scale-95 cursor-pointer"
            title="Clique para alternar entre os 30 tons terapêuticos"
            aria-label={`Tom ativo: ${prescription.timbre_global}. Clique para alternar entre os 30 tons`}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-[#126397] animate-pulse" />
            <span>Tom: {activeTone.emoji} {prescription.timbre_global}</span>
            <span className="text-[9px] bg-[#126397] text-white px-1.5 py-0.2 rounded-full font-bold">30 Tons ▾</span>
          </button>
        </div>

        {/* Volume & Safety Toggle */}
        <button
          onClick={toggleEmergencyMute}
          className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${
            emergencyMute
              ? 'bg-rose-100 text-rose-700 border border-rose-300'
              : 'bg-[#FAF3EB] border border-[#E8E1DA] text-[#414942] hover:bg-[#F2EFEB]'
          } shadow-xs focus:outline-none focus:ring-2 focus:ring-rose-500`}
          aria-label={emergencyMute ? 'Som silenciado. Clique para reativar volume' : 'Volume ativo seguro menor que 65 dB. Clique para silenciar'}
          title={emergencyMute ? 'Som Silenciado' : 'Volume Seguro ≤65dB'}
        >
          {emergencyMute ? <VolumeX className="w-4 h-4" aria-hidden="true" /> : <Volume2 className="w-4 h-4" aria-hidden="true" />}
        </button>
      </div>

      {/* ========================================================================= */}
      {/* ABA 1: TOCAR (GRADE SENSORIAL TÁTIL COM 20 SONS EM 4 COLEÇÕES) */}
      {/* ========================================================================= */}
      {activeTabPrado === 'tocar' && (
        <div className="w-full max-w-xl flex flex-col gap-3 my-auto z-10">
          {/* Quick Tone Selector & Style Mode Controller */}
          <div className="bg-[#FAF5EE] rounded-3xl p-2.5 sm:p-3 border border-[#E8E1DA] flex flex-col gap-2 shadow-2xs">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <span className="text-xl shrink-0 p-1.5 rounded-2xl bg-white border border-[#E8E1DA] shadow-2xs">
                  {activeTone.emoji}
                </span>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="font-lexend font-bold text-xs sm:text-sm text-[#1E1B17] truncate">
                      {activeTone.nome}
                    </span>
                    <span className="text-[10px] px-2 py-0.2 rounded-full font-medium bg-[#E8F3EA] text-[#21432D] border border-[#7CA787]/30">
                      {activeTone.tagDestaque}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#727971] truncate">
                    {activeTone.estilo} &bull; {activeTone.bpmIdeal} BPM &bull; {activeTone.escalaSugerida}
                  </p>
                </div>
              </div>

              {/* Mode Toggle Button: Play All with Active Tone vs Natural Pads */}
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  onClick={() => setPlayWithToneStyle(!playWithToneStyle)}
                  className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-lexend font-bold transition-all border ${
                    playWithToneStyle
                      ? 'bg-[#3E674B] text-white border-[#3E674B] shadow-2xs'
                      : 'bg-white text-[#635F59] border-[#E8E1DA] hover:bg-[#F4EFEA]'
                  }`}
                  title={
                    playWithToneStyle
                      ? 'Modo Estilo: Todos os pads tocam notas no tom terapêutico ativo'
                      : 'Modo Natureza: Cada pad toca seu instrumento individual da coleção'
                  }
                >
                  <Music2 className="w-3 h-3" />
                  <span className="hidden sm:inline">
                    {playWithToneStyle ? 'Tom Ativo' : 'Sons da Natureza'}
                  </span>
                  <span className="sm:hidden">
                    {playWithToneStyle ? 'Tom' : 'Pads'}
                  </span>
                </button>

                <button
                  onClick={() => setIsToneModalOpen(true)}
                  className="px-2.5 py-1 rounded-full bg-white hover:bg-[#F2ECE4] border border-[#D8CEBF] text-[#1E1B17] text-[11px] font-lexend font-bold transition-all shadow-2xs active:scale-95"
                >
                  Trocar Tom ▾
                </button>
              </div>
            </div>

            {/* Quick Strip of 10 Popular & Diverse Tones for 1-Touch Switching */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 pt-0.5 no-scrollbar">
              <span className="text-[10px] font-lexend font-semibold text-[#8C827A] shrink-0 pl-1">
                Tons Rápidos:
              </span>
              {[
                'cravo_barroco',
                'bossa_tamboril',
                'maracatu_alfa',
                'kalimba_432hz',
                'trompete_miles',
                'didgeridoo_vagal',
                'citara_meditativa',
                'violoncelo_dolce',
                'handpan_417hz',
                'taiko_grounding',
              ].map((aliasId) => {
                const tone = THERAPEUTIC_TONES_CATALOG.find((t) => t.id === aliasId);
                if (!tone) return null;
                const isSelected = prescription.timbre_global === tone.timbreAlias;
                const isAuditioning = auditioningToneId === tone.id;

                return (
                  <button
                    key={tone.id}
                    onClick={() => handleSelectTone(tone)}
                    className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-lexend font-semibold shrink-0 transition-all border ${
                      isSelected
                        ? 'bg-[#126397] text-white border-[#126397] shadow-2xs'
                        : isAuditioning
                        ? 'bg-amber-100 text-amber-900 border-amber-300'
                        : 'bg-white text-[#414942] border-[#E8E1DA] hover:bg-[#F2ECE4]'
                    }`}
                  >
                    <span>{tone.emoji}</span>
                    <span className="truncate max-w-25">{tone.nome.split(' ')[0]}</span>
                    {isSelected && <Check className="w-2.5 h-2.5" />}
                  </button>
                );
              })}

              <button
                onClick={() => setActiveTabPrado('estilos')}
                className="text-[10px] font-lexend font-bold text-[#126397] hover:underline px-2 py-0.5 rounded-full shrink-0 flex items-center gap-0.5"
              >
                <span>+ Ver 30 Tons</span>
              </button>
            </div>
          </div>

          {/* Soundscape Collection Switcher Pills */}
          <div className="flex items-center justify-center flex-wrap gap-1 p-1 bg-[#FAF3EB] rounded-full border border-[#E4DFD7] shadow-inner max-w-lg mx-auto">
            <button
              onClick={() => setSelectedColecao('jardim')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-lexend font-semibold transition-all ${
                selectedColecao === 'jardim'
                  ? 'bg-[#3E674B] text-white shadow-xs'
                  : 'text-[#635F59] hover:text-[#1E1B17]'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Jardim (5)</span>
            </button>

            <button
              onClick={() => setSelectedColecao('santuario')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-lexend font-semibold transition-all ${
                selectedColecao === 'santuario'
                  ? 'bg-[#3E674B] text-white shadow-xs'
                  : 'text-[#635F59] hover:text-[#1E1B17]'
              }`}
            >
              <Wind className="w-3.5 h-3.5" />
              <span>Santuário (5)</span>
            </button>

            <button
              onClick={() => setSelectedColecao('bosque')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-lexend font-semibold transition-all ${
                selectedColecao === 'bosque'
                  ? 'bg-[#3E674B] text-white shadow-xs'
                  : 'text-[#635F59] hover:text-[#1E1B17]'
              }`}
            >
              <Trees className="w-3.5 h-3.5" />
              <span>Bosque (5 Novos)</span>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            </button>

            <button
              onClick={() => setSelectedColecao('aurora')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-lexend font-semibold transition-all ${
                selectedColecao === 'aurora'
                  ? 'bg-[#3E674B] text-white shadow-xs'
                  : 'text-[#635F59] hover:text-[#1E1B17]'
              }`}
            >
              <Gem className="w-3.5 h-3.5" />
              <span>Aurora 432Hz (5 Novos)</span>
              <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
            </button>

            <button
              onClick={() => setSelectedColecao('todos')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-lexend font-semibold transition-all ${
                selectedColecao === 'todos'
                  ? 'bg-[#3E674B] text-white shadow-xs'
                  : 'text-[#635F59] hover:text-[#1E1B17]'
              }`}
            >
              <Music className="w-3.5 h-3.5" />
              <span>Todos (20)</span>
            </button>
          </div>

          {/* Sensory Pad Grid (Responsive tactile layout) */}
          <div
            className={`grid gap-2.5 sm:gap-3 transition-all ${
              selectedColecao === 'todos'
                ? 'grid-cols-2 sm:grid-cols-4 max-h-[54vh] overflow-y-auto pr-1'
                : 'grid-cols-2 sm:grid-cols-3'
            }`}
          >
            {visiblePads.map((pad) => {
              const PadIcon = pad.icon;
              const isPadActive = activePad === pad.id;
              const isCognitiveKey =
                prescription.numero_notas === 3 && (pad.id === 0 || pad.id === 1 || pad.id === 2);

              return (
                <button
                  key={pad.id}
                  onClick={() => handlePadPress(pad.id, pad.nome, pad.timbreLabel)}
                  aria-label={`Instrumento ${pad.id + 1}: ${pad.nome}, timbre ${pad.timbreLabel}. ${pad.descricaoTerapeutica}`}
                  aria-pressed={isPadActive}
                  className={`flex flex-col items-center justify-center p-3 sm:p-4 rounded-4xl border-2 transition-all duration-150 cursor-pointer relative overflow-hidden focus:outline-none focus:ring-2 focus:ring-[#3E674B] focus:ring-offset-2 ${
                    pad.bgClass
                  } ${pad.borderClass} ${
                    isPadActive
                      ? `scale-95 ${pad.activeBgClass} shadow-inner`
                      : 'tactile-pad hover:scale-[1.02]'
                  } ${isCognitiveKey ? 'ring-2 ring-emerald-500/60 ring-offset-2' : ''}`}
                  style={{ minHeight: selectedColecao === 'todos' ? '108px' : '135px' }}
                >
                  {/* 3-note mode focus glow */}
                  {isCognitiveKey && (
                    <span className="absolute top-2 right-2 text-[9px] font-bold px-1.5 py-0.2 rounded-full bg-[#3E674B] text-white">
                      ★ Nota {pad.id + 1}
                    </span>
                  )}

                  <div
                    className={`w-10 h-10 sm:w-11 sm:h-11 rounded-full flex items-center justify-center mb-1.5 shadow-xs transition-transform ${
                      pad.iconBgClass
                    } ${isPadActive ? 'scale-115' : ''}`}
                    aria-hidden="true"
                  >
                    <PadIcon className={`w-5 h-5 ${pad.iconColorClass}`} aria-hidden="true" />
                  </div>

                  <span className={`font-lexend font-bold text-xs sm:text-sm text-center leading-tight ${pad.textColorClass}`}>
                    {pad.nome}
                  </span>

                  <span className={`font-atkinson text-[10px] sm:text-[11px] mt-0.5 text-center leading-tight ${pad.subtextColorClass}`}>
                    {pad.timbreLabel}
                  </span>
                </button>
              );
            })}
          </div>

          {/* "Sua Vez de Tocar" & Fluid Organic Wave Feedback */}
          <div className="w-full rounded-4xl bg-[#FAF5EE] border border-[#E8E1DA] p-3.5 sm:p-4 tactile-card flex flex-col items-center text-center relative overflow-hidden">
            {/* Gentle Status Pill with Live Modulated Parameters */}
            <div className="flex flex-col items-center gap-1 mb-1">
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#E8F3EA] border border-[#7CA787]/30 text-xs font-lexend font-semibold text-[#234A2E]">
                <span
                  className={`w-2 h-2 rounded-full bg-[#3E674B] ${
                    isMetronomePulsing ? 'scale-150 animate-ping' : ''
                  }`}
                  aria-hidden="true"
                />
                <span>Sua Vez de Tocar</span>
                <span className="text-[10px] text-[#3E674B] font-bold">
                  &bull; {prescription.bpm} BPM
                </span>
              </div>

              {/* Scale and Timbre Indicator */}
              <div className="flex items-center gap-1.5 text-[11px] font-lexend text-[#554E45]">
                <span className="px-2.5 py-0.5 rounded-full bg-[#FAF3EB] border border-[#D8CEBF] font-semibold text-[#1E1B17]">
                  {prescription.numero_notas === 3 ? '⭐ Escala 3 Notas (Alívio)' : prescription.escala}
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-[#EAF3EC] border border-[#7CA787]/40 text-[#21432D] font-medium">
                  Voz: {prescription.timbre_global}
                </span>
              </div>
            </div>

            {/* Sine wave visualizer responding to rhythm and touches */}
            <div className="w-full h-7 flex items-center justify-center my-0.5 relative" aria-hidden="true">
              <svg
                className="w-full h-6 text-[#7CA787] overflow-visible"
                viewBox="0 0 300 40"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <path
                  d={
                    isMetronomePulsing || activePad !== null
                      ? 'M0,20 Q37.5,5 75,20 T150,20 T225,20 T300,20'
                      : 'M0,20 Q37.5,15 75,20 T150,20 T225,20 T300,20'
                  }
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="3"
                  strokeLinecap="round"
                  className="transition-all duration-300"
                />
              </svg>
            </div>

            {/* Comforting Affirmation */}
            <p className="font-atkinson text-xs text-[#554E45] max-w-sm leading-relaxed">
              20 sons terapêuticos puramente consonantais.{' '}
              <strong className="font-semibold text-[#2E2820]">Não existem notas erradas.</strong>
            </p>

            {/* Real-time latency feedback badge if touched */}
            {lastFeedback && (
              <div
                role="status"
                aria-live="polite"
                className="mt-1 text-[11px] font-lexend px-3 py-0.5 rounded-full bg-[#EBF2F7] text-[#126397] border border-[#C5DCED] animate-fade-in"
              >
                {lastFeedback.padName} &bull; Latência: <strong>{lastFeedback.latencyMs} ms</strong> &bull; Offset:{' '}
                <strong>{lastFeedback.offsetMs > 0 ? `+${lastFeedback.offsetMs}ms` : `${lastFeedback.offsetMs}ms`}</strong>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* ABA: 30 TONS (CATÁLOGO CLÍNICO COMPLETO DOS 30 TONS TERAPÊUTICOS NMT) */}
      {/* ========================================================================= */}
      {activeTabPrado === 'estilos' && (
        <div className="w-full max-w-xl flex flex-col gap-3 my-auto z-10 max-h-[72vh] overflow-y-auto pr-1">
          {/* Header Clínico do Catálogo */}
          <div className="bg-[#FAF5EE] border border-[#E8E1DA] rounded-4xl p-4 text-center">
            <span className="text-[11px] font-lexend font-bold text-[#126397] uppercase tracking-wider bg-[#E4F1FA] px-2.5 py-0.5 rounded-full border border-[#6CACE4]/40">
              Farmacologia Acústica NMT &bull; 30 Estilos Terapêuticos
            </span>
            <h3 className="font-lexend font-bold text-base sm:text-lg text-[#1E1B17] mt-1.5">
              Catálogo de Tons & Estilos Musicais
            </h3>
            <p className="text-xs text-[#554E45] mt-1 max-w-md mx-auto leading-relaxed">
              30 instrumentos e timbres sintetizados em tempo real via Web Audio API. Cada tom conta com afinação consonantal estrita, envelopes anti-sobressalto e corte seguro de agudos (&le;4.2 kHz) para pacientes neurodivergentes.
            </p>
          </div>

          {/* Card do Tom Atualmente Selecionado */}
          <div className="p-3.5 sm:p-4 rounded-3xl bg-linear-to-r from-[#E4F1FA] via-[#EEF6FC] to-[#FAF5EE] border-2 border-[#6CACE4]/50 shadow-xs flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <span className="text-3xl shrink-0 p-2 rounded-2xl bg-white border border-[#6CACE4]/40 shadow-xs">
                {activeTone.emoji}
              </span>
              <div className="min-w-0">
                <span className="text-[10px] font-lexend font-bold text-[#126397] uppercase tracking-wider">
                  Tom Ativo no Prado
                </span>
                <h4 className="font-lexend font-bold text-sm sm:text-base text-[#104369] truncate">
                  {activeTone.nome}
                </h4>
                <p className="text-[11px] text-[#1B6CA2] truncate">
                  {activeTone.estilo} &bull; {activeTone.bpmIdeal} BPM &bull; {activeTone.escalaSugerida}
                </p>
              </div>
            </div>

            <button
              onClick={() => setActiveTabPrado('tocar')}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#126397] hover:bg-[#0e4f7a] text-white text-xs font-lexend font-bold shadow-xs active:scale-95 transition-all shrink-0 cursor-pointer"
            >
              <Music2 className="w-3.5 h-3.5" />
              <span>Tocar Agora</span>
            </button>
          </div>

          {/* Barra de Busca & Filtros por Categoria Clínica */}
          <div className="bg-[#FAF5EE] border border-[#E8E1DA] rounded-3xl p-3 flex flex-col gap-2.5">
            {/* Input de Busca */}
            <div className="relative">
              <Search className="w-4 h-4 text-[#8C827A] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={toneSearchTerm}
                onChange={(e) => setToneSearchTerm(e.target.value)}
                placeholder="Buscar tom (ex: Cravo, Maracatu, Didgeridoo, TDAH, 432Hz)..."
                className="w-full pl-9 pr-8 py-2 rounded-2xl bg-white border border-[#E8E1DA] text-xs font-atkinson text-[#1E1B17] placeholder:text-[#8C827A] focus:outline-none focus:ring-2 focus:ring-[#126397]"
              />
              {toneSearchTerm && (
                <button
                  onClick={() => setToneSearchTerm('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#8C827A] hover:text-[#1E1B17]"
                  aria-label="Limpar busca"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Chips de Categoria */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
              {[
                { id: 'todos', label: 'Todos (30)' },
                { id: 'foco_cognitivo', label: 'Foco Cognitivo' },
                { id: 'ritmo_motor', label: 'Coordenação Rítmica' },
                { id: 'acolhimento_afetivo', label: 'Acolhimento' },
                { id: 'relaxamento_vagal', label: 'Relaxamento Vagal' },
                { id: 'estimulacao_ludica', label: 'Estimulação Lúdica' },
              ].map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setSelectedToneCategory(cat.id)}
                  className={`px-3 py-1 rounded-full text-[11px] font-lexend font-semibold shrink-0 transition-all cursor-pointer ${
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

          {/* Lista de Tons Filtrados (Grid dos 30 estilos) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {filteredTones.map((tone) => {
              const isActive = prescription.timbre_global === tone.timbreAlias;
              const isAuditioning = auditioningToneId === tone.id;

              return (
                <div
                  key={tone.id}
                  className={`p-3.5 rounded-2xl border-2 flex flex-col justify-between transition-all ${
                    isActive
                      ? 'border-[#126397] bg-[#F0F7FC] shadow-sm ring-1 ring-[#126397]'
                      : 'border-[#E8E1DA] bg-white hover:border-[#6CACE4]/60'
                  }`}
                >
                  <div className="flex flex-col gap-2">
                    {/* Header do Card */}
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="text-2xl p-1.5 rounded-xl bg-[#FAF5EE] border border-[#E8E1DA] shrink-0">
                          {tone.emoji}
                        </span>
                        <div>
                          <h4 className="font-lexend font-bold text-xs sm:text-sm text-[#1E1B17]">
                            {tone.nome}
                          </h4>
                          <span className="text-[10px] font-semibold text-[#8C827A] block">
                            {tone.estilo}
                          </span>
                        </div>
                      </div>

                      {isActive && (
                        <span className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-[#126397] text-white shrink-0 flex items-center gap-0.5">
                          <Check className="w-2.5 h-2.5" /> Ativo
                        </span>
                      )}
                    </div>

                    {/* Badge de Destaque Clínico & Parâmetros */}
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-[10px] px-2 py-0.2 rounded-full font-medium bg-[#E8F3EA] text-[#21432D] border border-[#7CA787]/30">
                        {tone.tagDestaque}
                      </span>
                      <span className="text-[10px] px-1.5 py-0.2 rounded-full font-mono bg-[#FAF5EE] text-[#554E45] border border-[#E8E1DA]">
                        {tone.bpmIdeal} BPM
                      </span>
                      <span className="text-[10px] px-1.5 py-0.2 rounded-full font-mono bg-[#FAF5EE] text-[#554E45] border border-[#E8E1DA]">
                        {tone.escalaSugerida}
                      </span>
                    </div>

                    {/* Descrição Acústica e Indicação */}
                    <p className="text-[11px] text-[#554E45] leading-snug">
                      {tone.descricaoAuditiva}
                    </p>

                    <div className="p-2 rounded-xl bg-[#FAF5EE] border border-[#E8E1DA] text-[10px] text-[#554E45] leading-tight">
                      <strong className="text-[#1E1B17]">Benefício NMT:</strong> {tone.beneficioClinicoNMT}
                    </div>

                    <p className="text-[10px] text-[#8C827A]">
                      <strong>Indicação:</strong> {tone.indicacaoPaciente}
                    </p>
                  </div>

                  {/* Botões de Ação */}
                  <div className="grid grid-cols-2 gap-2 mt-3 pt-2 border-t border-[#E8E1DA]">
                    <button
                      onClick={(e) => handleAuditionTone(tone, e)}
                      className={`flex items-center justify-center gap-1.5 py-1.5 rounded-xl text-xs font-lexend font-bold border transition-all cursor-pointer ${
                        isAuditioning
                          ? 'bg-amber-100 text-amber-900 border-amber-300 animate-pulse'
                          : 'bg-[#FAF5EE] hover:bg-[#F2ECE4] text-[#1E1B17] border-[#E8E1DA]'
                      }`}
                    >
                      <Play className={`w-3 h-3 ${isAuditioning ? 'text-amber-700' : 'text-[#126397]'}`} />
                      <span>{isAuditioning ? 'Tocando...' : 'Amostra'}</span>
                    </button>

                    <button
                      onClick={() => handleSelectTone(tone, true)}
                      className={`flex items-center justify-center gap-1.5 py-1.5 rounded-xl text-xs font-lexend font-bold transition-all cursor-pointer shadow-2xs ${
                        isActive
                          ? 'bg-[#3E674B] text-white hover:bg-[#32543d]'
                          : 'bg-[#126397] hover:bg-[#0e4f7a] text-white'
                      }`}
                    >
                      <Music2 className="w-3 h-3" />
                      <span>{isActive ? 'Tocar no Prado' : 'Ativar no Prado'}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {filteredTones.length === 0 && (
            <div className="p-8 text-center bg-white rounded-3xl border border-[#E8E1DA]">
              <p className="text-sm font-lexend font-bold text-[#1E1B17]">
                Nenhum tom encontrado para "{toneSearchTerm}"
              </p>
              <button
                onClick={() => {
                  setToneSearchTerm('');
                  setSelectedToneCategory('todos');
                }}
                className="mt-2 text-xs text-[#126397] font-bold hover:underline"
              >
                Limpar filtros de busca
              </button>
            </div>
          )}
        </div>
      )}

      {/* ========================================================================= */}
      {/* ABA 2: 20 SONS (BIBLIOTECA TERAPÊUTICA & GUIA CLÍNICO NMT) */}
      {/* ========================================================================= */}
      {activeTabPrado === 'sons' && (
        <div className="w-full max-w-xl flex flex-col gap-3 my-auto z-10 max-h-[68vh] overflow-y-auto pr-1">
          <div className="bg-[#FAF5EE] border border-[#E8E1DA] rounded-4xl p-4 text-center">
            <span className="text-xs font-lexend font-bold text-[#3E674B] uppercase tracking-wider">
              Guia Farmacológico Acústico
            </span>
            <h3 className="font-lexend font-bold text-base text-[#1E1B17] mt-0.5">
              Catálogo Clínico dos 20 Sons Terapêuticos
            </h3>
            <p className="text-xs text-[#554E45] mt-1 max-w-md mx-auto leading-relaxed">
              Cada som foi modelado acusticamente com envelopes anti-sobressalto (&gt;30ms attack), corte seguro de agudos (&lt;4.2 kHz) e consonância harmônica estrita para segurança neuroceptiva.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {ALL_20_PADS.map((pad) => {
              const PadIcon = pad.icon;
              return (
                <div
                  key={pad.id}
                  className={`p-3.5 rounded-2xl border flex flex-col justify-between ${pad.bgClass} ${pad.borderClass}`}
                >
                  <div className="flex items-start gap-3">
                    <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${pad.iconBgClass}`}>
                      <PadIcon className={`w-4 h-4 ${pad.iconColorClass}`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <h4 className={`font-lexend font-bold text-xs ${pad.textColorClass}`}>
                          {pad.id + 1}. {pad.nome}
                        </h4>
                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-white/70 text-[#414942]">
                          Pad {pad.id}
                        </span>
                      </div>
                      <span className={`text-[10px] font-medium block mt-0.5 ${pad.subtextColorClass}`}>
                        {pad.timbreLabel}
                      </span>
                      <p className="text-[11px] text-[#414942] mt-1.5 leading-snug">
                        {pad.descricaoTerapeutica}
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={() => handlePadPress(pad.id, pad.nome, pad.timbreLabel)}
                    className="mt-3 flex items-center justify-center gap-1.5 w-full py-1.5 rounded-xl bg-white/80 hover:bg-white text-xs font-lexend font-bold text-[#1E1B17] border border-black/5 shadow-2xs transition-all active:scale-95"
                  >
                    <Play className="w-3 h-3 text-[#3E674B]" />
                    <span>Ouvir Amostra Segura</span>
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* ABA 3: DESCANSO (PAUSA SENSORIAL & RESPIRAÇÃO PARASSIMPÁTICA) */}
      {/* ========================================================================= */}
      {activeTabPrado === 'descanso' && (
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

          {/* Calming breathing guide circle */}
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
                {breathPhase === 'inspire' ? 'Inspire...' : breathPhase === 'segure' ? 'Segure...' : 'Expire devagar'}
              </span>
              <span className="text-[10px] text-[#554E45] mt-0.5">Respiração 4-4-6</span>
            </div>
          </div>

          <button
            onClick={() => setActiveTabPrado('tocar')}
            className="flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#3E674B] hover:bg-[#34573f] text-white text-xs font-lexend font-bold shadow-sm active:scale-95 transition-all"
          >
            <Music2 className="w-4 h-4" />
            <span>Voltar ao Prado Sensorial</span>
          </button>
        </div>
      )}

      {/* ========================================================================= */}
      {/* ABA 4: COMUNICADOR VISUAL BÁSICO INTEGRADO (CAA / PECS) & GAMIFICAÇÃO */}
      {/* ========================================================================= */}
      {activeTabPrado === 'comunicador' && (
        <div className="w-full max-w-xl flex flex-col gap-4 my-auto z-10 animate-fade-in">
          {/* Gamificação Leve: 14 Dias Seguidos • Broto em floração */}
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
                  try { navigator.vibrate([30, 50, 30]); } catch (e) {}
                }
              }}
              className="p-2.5 rounded-2xl bg-white text-[#3E674B] hover:bg-[#E2F1E6] border border-[#7CA787]/40 shadow-xs active:scale-95 transition-all text-center shrink-0"
              title="Celebrar conquista com som de sino"
            >
              <Sparkles className="w-5 h-5 mx-auto" />
              <span className="text-[9px] font-bold block mt-0.5">Celebrar</span>
            </button>
          </div>

          {/* Cartões Grandes de Comunicação Aumentativa e Alternativa (CAA) */}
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
              {[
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
              ].map((card) => (
                <button
                  key={card.id}
                  onClick={() => {
                    soundEngine.playPad(card.soundPad, card.timbre as any);
                    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
                      try { navigator.vibrate(60); } catch (e) {}
                    }
                  }}
                  className={`p-4 rounded-2xl border-2 transition-all flex flex-col items-center justify-center text-center gap-2 active:scale-95 shadow-xs hover:shadow-md ${card.bg} ${card.borda}`}
                >
                  <span className="text-3xl sm:text-4xl">{card.emoji}</span>
                  <strong className={`font-lexend text-xs font-bold ${card.texto}`}>
                    {card.rotulo}
                  </strong>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Bottom Sensory Tab Navigation */}
      <div className="w-full max-w-xl flex items-center justify-around py-2 px-2 sm:px-4 rounded-full bg-[#FAF3EB]/95 backdrop-blur-md border border-[#E8E1DA] shadow-md z-10 mt-2">
        <button
          onClick={() => setActiveTabPrado('tocar')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full font-lexend text-xs font-bold transition-all cursor-pointer ${
            activeTabPrado === 'tocar'
              ? 'bg-[#3E674B] text-white shadow-xs'
              : 'text-[#635F59] hover:text-[#1E1B17]'
          }`}
        >
          <Music2 className="w-4 h-4" />
          <span>Tocar</span>
        </button>

        <button
          onClick={() => setActiveTabPrado('estilos')}
          className={`flex items-center gap-1 px-2.5 sm:px-3 py-1.5 rounded-full font-lexend text-xs font-bold transition-all cursor-pointer ${
            activeTabPrado === 'estilos'
              ? 'bg-[#126397] text-white shadow-xs'
              : 'text-[#635F59] hover:text-[#1E1B17]'
          }`}
          title="Catálogo dos 30 Tons Terapêuticos"
        >
          <Sparkles className="w-4 h-4" />
          <span>30 Tons</span>
          <span className={`text-[9px] font-bold px-1.5 py-0.2 rounded-full ${
            activeTabPrado === 'estilos' ? 'bg-white text-[#126397]' : 'bg-[#126397]/15 text-[#126397]'
          }`}>
            30
          </span>
        </button>

        <button
          onClick={() => setActiveTabPrado('sons')}
          className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full font-lexend text-xs font-medium transition-all cursor-pointer ${
            activeTabPrado === 'sons'
              ? 'bg-[#3E674B] text-white shadow-xs'
              : 'text-[#635F59] hover:text-[#1E1B17]'
          }`}
        >
          <Bell className="w-4 h-4" />
          <span className="hidden sm:inline">20 Sons</span>
          <span className="sm:hidden">Sons</span>
        </button>

        <button
          onClick={() => setActiveTabPrado('comunicador')}
          className={`flex items-center gap-1 px-2.5 sm:px-3 py-1.5 rounded-full font-lexend text-xs font-bold transition-all cursor-pointer ${
            activeTabPrado === 'comunicador'
              ? 'bg-[#3E674B] text-white shadow-xs'
              : 'text-[#635F59] hover:text-[#1E1B17]'
          }`}
          title="Prancha de Comunicação Visual Aumentativa e Alternativa (CAA)"
        >
          <Smile className="w-4 h-4" />
          <span className="hidden sm:inline">Eu Quero (CAA)</span>
          <span className="sm:hidden">CAA</span>
        </button>

        <button
          onClick={() => setActiveTabPrado('descanso')}
          className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full font-lexend text-xs font-medium transition-all cursor-pointer ${
            activeTabPrado === 'descanso'
              ? 'bg-[#3E674B] text-white shadow-xs'
              : 'text-[#635F59] hover:text-[#1E1B17]'
          }`}
        >
          <Heart className="w-4 h-4" />
          <span>Pausa</span>
        </button>
      </div>

      {/* ========================================================================= */}
      {/* MODAL DE SELEÇÃO RÁPIDA DOS 30 TONS TERAPÊUTICOS */}
      {/* ========================================================================= */}
      {isToneModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="tone-modal-title"
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 animate-fade-in"
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsToneModalOpen(false);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Escape') setIsToneModalOpen(false);
          }}
        >
          <div className="bg-[#FAF5EE] border border-[#E8E1DA] rounded-[2.25rem] w-full max-w-xl max-h-[85vh] flex flex-col shadow-2xl overflow-hidden">
            {/* Modal Header */}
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
                onClick={() => setIsToneModalOpen(false)}
                className="w-8 h-8 rounded-full flex items-center justify-center bg-[#FAF5EE] hover:bg-[#E8E1DA] text-[#554E45] transition-all cursor-pointer"
                aria-label="Fechar seletor de tons"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Search & Category Filter */}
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

            {/* Scrollable Tone List */}
            <div className="p-3 sm:p-4 overflow-y-auto flex-1 flex flex-col gap-2">
              {filteredTones.map((tone) => {
                const isSelected = prescription.timbre_global === tone.timbreAlias;
                const isAuditioning = auditioningToneId === tone.id;

                return (
                  <div
                    key={tone.id}
                    onClick={() => handleSelectTone(tone, true)}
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
                        onClick={(e) => handleAuditionTone(tone, e)}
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
                        onClick={() => handleSelectTone(tone, true)}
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

            {/* Modal Footer */}
            <div className="p-3 border-t border-[#E8E1DA] bg-white/70 flex items-center justify-between text-[11px] text-[#727971]">
              <span>Mostrando {filteredTones.length} de {THERAPEUTIC_TONES_CATALOG.length} estilos</span>
              <button
                onClick={() => {
                  setActiveTabPrado('estilos');
                  setIsToneModalOpen(false);
                }}
                className="text-[#126397] font-bold hover:underline cursor-pointer"
              >
                Abrir Catálogo Completo &rarr;
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
