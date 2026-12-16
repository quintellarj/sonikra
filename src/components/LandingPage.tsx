import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext.tsx';
import { useClinical } from '../context/ClinicalContext.tsx';
import { getDefaultViewForRole } from '../routes.ts';
import { useAccessibility } from '../context/AccessibilityContext.tsx';
import { soundEngine } from '../audio/soundEngine.ts';
import { supabase } from '../lib/supabaseClient.ts';
import { CLINICAL_SERVICES } from '../data/servicesData.ts';
import {
  formatPhone,
  formatCep,
  calculateAge,
  fetchAddressByCep,
  validateEmail,
} from '../utils/formatters.ts';
import {
  Radio,
  Sparkles,
  ShieldCheck,
  Activity,
  Award,
  Users,
  Heart,
  FileText,
  Sliders,
  CheckCircle2,
  ArrowRight,
  Lock,
  Volume2,
  ChevronDown,
  Building,
  Mail,
  Phone,
  Send,
  Eye,
  Settings,
  HelpCircle,
  Clock,
  Play,
  Check,
  Stethoscope,
  Smile,
  Layers,
  ExternalLink,
  Info,
  X,
  MapPin,
  Calendar,
  GraduationCap,
  BookOpen,
  AlertCircle,
  Music,
} from 'lucide-react';
import { THERAPEUTIC_TONES_CATALOG, TherapeuticToneItem } from '../data/therapeuticTonesData.ts';
import { LanguageSwitcher } from './navigation/LanguageSwitcher.tsx';
import { ThemeToggle } from './navigation/ThemeToggle.tsx';
import {
  ServiceRequestSection,
  ServiceRequestFormState,
  EmailDispatchInfoState,
} from './landing/ServiceRequestSection.tsx';
import { LandingFooter } from './landing/LandingFooter.tsx';

export const LandingPage: React.FC = () => {
  const { currentUser, setIsLoginModalOpen } = useAuth();

  const {
    setActiveView,
    openServiceDetail,
    preselectedRequestService,
    setPreselectedRequestService,
  } = useClinical();
  const { setIsSettingsModalOpen, highContrast, relaxedSpacing } = useAccessibility();

  // Interactive sensory pad demo states
  const [activePadIndex, setActivePadIndex] = useState<number | null>(null);
  const [activeToneSampleId, setActiveToneSampleId] = useState<string | null>(null);
  const [lastPlayedNote, setLastPlayedNote] = useState<string>('Toque em um pad para ouvir');

  // Service Request Form States com campos expandidos
  const [formData, setFormData] = useState({
    nome: '',
    cargo: 'Musicoterapeuta',
    instituicao: '',
    email: '',
    telefoneCelular: '',
    telefoneFixo: '',
    cep: '',
    endereco: '',
    cidade: '',
    uf: '',
    dataNascimentoPraticante: '',
    idadeCalculada: null as number | null,
    tipoServico: 'Implantação Clínica Completa (Clínicas e Consultórios)',
    numPacientes: '6 a 20 praticantes',
    condicoes: ['TEA (Níveis 1, 2 ou 3)'],
    mensagem: '',
  });

  const [isSearchingCepLanding, setIsSearchingCepLanding] = useState(false);
  const [formSubmitted, setFormSubmitted] = useState<boolean>(false);
  const [protocolTicket, setProtocolTicket] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [emailDispatchInfo, setEmailDispatchInfo] = useState<{
    clinica: boolean;
    confirmacao: boolean;
    canal: string;
    emailClinica?: string | null;
  } | null>(null);
  const [complianceModalTab, setComplianceModalTab] = useState<'lgpd' | 'nmt' | 'wcag' | null>(null);

  // Sincroniza serviço pré-selecionado vindo da página de detalhes do serviço
  useEffect(() => {
    if (preselectedRequestService) {
      setFormData((prev) => ({ ...prev, tipoServico: preselectedRequestService }));
    }
  }, [preselectedRequestService]);

  // Play audio pad in hero demo
  const handlePlayPad = (index: number, name: string) => {
    setActivePadIndex(index);
    setLastPlayedNote(`Tocando: ${name} · Escala Pentatônica Segura`);
    soundEngine.playPad(index);
    setTimeout(() => {
      setActivePadIndex(null);
    }, 600);
  };

  const handlePlayToneSample = (tone: typeof THERAPEUTIC_TONES_CATALOG[0]) => {
    setActiveToneSampleId(tone.id);
    setLastPlayedNote(`Estilo Ativo: ${tone.nome} (${tone.estilo}) · ${tone.beneficioClinicoNMT}`);
    soundEngine.playPad(0, tone.timbreAlias);
    setTimeout(() => {
      setActiveToneSampleId(null);
    }, 1200);
  };


  const handleCondicaoToggle = (condicao: string) => {
    setFormData((prev) => {
      const exists = prev.condicoes.includes(condicao);
      if (exists) {
        return { ...prev, condicoes: prev.condicoes.filter((c) => c !== condicao) };
      } else {
        return { ...prev, condicoes: [...prev.condicoes, condicao] };
      }
    });
  };

  const handleCepLookupLanding = async (val: string) => {
    const formatted = formatCep(val);
    setFormData((prev) => ({ ...prev, cep: formatted }));
    const clean = formatted.replace(/\D/g, '');
    if (clean.length === 8) {
      setIsSearchingCepLanding(true);
      const res = await fetchAddressByCep(clean);
      setIsSearchingCepLanding(false);
      if (res) {
        setFormData((prev) => ({
          ...prev,
          endereco: `${res.logradouro}${res.bairro ? ` - ${res.bairro}` : ''}`,
          cidade: res.localidade,
          uf: res.uf,
        }));
      }
    }
  };

  const handleDateChange = (val: string) => {
    const age = calculateAge(val);
    setFormData((prev) => ({
      ...prev,
      dataNascimentoPraticante: val,
      idadeCalculada: age,
    }));
  };

  const handleSubmitRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    const telefonePrincipal = formData.telefoneCelular || formData.telefoneFixo || '';

    const payload = {
      ...formData,
      telefone: telefonePrincipal,
      idade: formData.idadeCalculada,
    };

    try {
      const response = await fetch('/api/solicitar-servico', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        const data = await response.json();
        const ticket = data.protocolTicket || `REQ-${new Date().getFullYear()}${String(new Date().getMonth() + 1).padStart(2, '0')}-${Math.floor(1000 + Math.random() * 9000)}`;
        setProtocolTicket(ticket);
        setEmailDispatchInfo({
          clinica: !!data.emailClinicaDisparado,
          confirmacao: !!data.emailConfirmacaoDisparado,
          canal: data.canalDisparo || '',
          emailClinica: data.emailClinica || null,
        });
        if (supabase.isConfigured()) {
          supabase.from('solicitacoes_servico_piloto').insert({
            protocolo: ticket,
            nome_responsavel: formData.nome || 'Não informado',
            cargo: formData.cargo,
            instituicao: formData.instituicao || 'Não informada',
            email: formData.email,
            telefone: telefonePrincipal,
            tipo_servico: formData.tipoServico,
            num_pacientes: formData.numPacientes,
            condicoes_atendidas: formData.condicoes,
            mensagem: formData.mensagem,
            status: 'Aguardando Validação',
          }).then(() => {}).catch(() => {});
        }
      } else {
        const ticket = `REQ-${new Date().getFullYear()}${String(new Date().getMonth() + 1).padStart(2, '0')}-${Math.floor(1000 + Math.random() * 9000)}`;
        setProtocolTicket(ticket);
      }
    } catch {
      const ticket = `REQ-${new Date().getFullYear()}${String(new Date().getMonth() + 1).padStart(2, '0')}-${Math.floor(1000 + Math.random() * 9000)}`;
      setProtocolTicket(ticket);
    } finally {
      setFormSubmitted(true);
      setIsSubmitting(false);
    }
  };

  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-clip bg-sonikra-bg-base text-sonikra-text-primary font-atkinson flex flex-col selection:bg-sonikra-accent-border/40 selection:text-sonikra-text-primary">
      {/* ========================================================================= */}
      {/* 1. TOP INSTITUTIONAL NAVIGATION (RESPONSIVA SEM OVERFLOW HORIZONTAL)      */}
      {/* ========================================================================= */}
      <nav className="sticky top-0 z-40 w-full bg-sonikra-bg-base/92 backdrop-blur-xl border-b border-sonikra-border-subtle px-3 sm:px-6 lg:px-8 transition-all font-atkinson">
        <div className="max-w-7xl mx-auto min-h-16 py-2 flex items-center justify-between gap-2 sm:gap-4 min-w-0">
          {/* Logo & Identity */}
          <div
            onClick={() => scrollToSection('sobre')}
            className="flex items-center gap-2.5 sm:gap-3 cursor-pointer group shrink-0 select-none min-w-0"
            title="Sonikra - Musicoterapia Adaptativa"
          >
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-2xl overflow-hidden bg-white border border-sonikra-border-subtle flex items-center justify-center shadow-xs group-hover:scale-105 transition-transform shrink-0">
              <img
                src="/logo.jpeg"
                alt="Logo Sonikra"
                className="w-full h-full object-cover scale-125"
              />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 sm:gap-2">
                <span className="font-lexend font-bold text-lg sm:text-xl text-[#1E1B17] tracking-tight group-hover:text-[#3E674B] transition-colors leading-none">
                  Sonikra
                </span>
                <span className="text-[10px] font-lexend font-semibold px-2 py-0.5 rounded-full bg-[#E2F1E6] text-[#21432D] border border-[#7CA787]/30">
                  NMT
                </span>
              </div>
              <span className="hidden 2xl:block text-[11px] text-[#635F59] font-atkinson leading-tight mt-0.5 truncate">
                Musicoterapia &bull; Neuroacústica &bull; LGPD
              </span>
            </div>
          </div>

          {/* Center Links (Desktop - Compacto com folga em 1280px+ sem sobrepor CTAs) */}
          <div className="hidden xl:flex items-center justify-center gap-4 2xl:gap-6 text-xs font-lexend font-medium text-[#554E45] min-w-0 flex-1 px-2">
            <a
              href="#sobre"
              onClick={(e) => { e.preventDefault(); scrollToSection('sobre'); }}
              className="hover:text-[#3E674B] transition-colors cursor-pointer whitespace-nowrap"
            >
              Sobre
            </a>
            <a
              href="#pilares"
              onClick={(e) => { e.preventDefault(); scrollToSection('pilares'); }}
              className="hover:text-[#3E674B] transition-colors cursor-pointer whitespace-nowrap"
            >
              Pilares
            </a>
            <a
              href="#amostra-sonora"
              onClick={(e) => { e.preventDefault(); scrollToSection('amostra-sonora'); }}
              className="hover:text-[#3E674B] transition-colors cursor-pointer whitespace-nowrap"
            >
              Amostra Sonora
            </a>
            <a
              href="#ecossistema"
              onClick={(e) => { e.preventDefault(); scrollToSection('ecossistema'); }}
              className="hover:text-[#3E674B] transition-colors cursor-pointer whitespace-nowrap"
            >
              Para Quem É
            </a>
            <a
              href="#servicos-especializados"
              onClick={(e) => { e.preventDefault(); scrollToSection('servicos-especializados'); }}
              className="hover:text-[#3E674B] transition-colors cursor-pointer whitespace-nowrap"
            >
              Serviços
            </a>
          </div>

          {/* Right Action CTAs */}
          <div className="flex items-center gap-2 shrink-0">
            <ThemeToggle compact />
            <LanguageSwitcher position="inline" />
            {currentUser ? (
              <button
                onClick={() => setActiveView(getDefaultViewForRole(currentUser.role))}
                className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#21432D] text-white text-xs font-lexend font-bold hover:bg-[#183322] transition-all cursor-pointer shadow-sm whitespace-nowrap"
              >
                <span>Acessar Painel</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#A5D1AF]" />
              </button>
            ) : (
              <>
                <button
                  onClick={() => setIsLoginModalOpen(true)}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-[#D8CEBF] text-xs font-lexend font-semibold text-[#2E2820] hover:bg-[#FAF5EE] hover:border-[#3E674B] transition-all cursor-pointer shadow-xs whitespace-nowrap"
                  title="Acessar o sistema com e-mail e senha cadastrados"
                >
                  <Lock className="w-3.5 h-3.5 text-[#3E674B]" />
                  <span>Entrar</span>
                </button>

                <button
                  onClick={() => scrollToSection('solicitar-servico')}
                  className="hidden sm:flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#21432D] text-white text-xs font-lexend font-bold hover:bg-[#183322] transition-all cursor-pointer shadow-sm whitespace-nowrap"
                >
                  <span>Solicitar Serviço</span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#A5D1AF]" />
                </button>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* ========================================================================= */}
      {/* 2. HERO SECTION                                                           */}
      {/* ========================================================================= */}
      <header className="relative pt-10 sm:pt-12 pb-14 sm:pb-16 px-4 sm:px-6 lg:px-8 border-b border-sonikra-border-subtle overflow-hidden w-full bg-sonikra-bg-base">
        {/* Subtle Ambient Clinical Radial Lighting */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-3xl h-80 bg-linear-to-b from-sonikra-accent-border/25 to-transparent rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-5xl mx-auto text-center relative z-10 min-w-0">
          {/* Institutional Badge */}
          <div className="inline-flex flex-wrap items-center justify-center gap-2 px-3.5 py-1.5 rounded-full bg-sonikra-accent-soft border border-sonikra-accent-border text-xs font-lexend font-bold text-sonikra-accent-primary mb-5 shadow-xs max-w-full">
            <Sparkles className="w-3.5 h-3.5 text-sonikra-accent-primary shrink-0" />
            <span>Ecossistema Digital de Musicoterapia Adaptativa &bull; WCAG AAA</span>
          </div>

          {/* Hero Tagline / Pitch */}
          <h1 className="font-lexend font-bold text-3xl sm:text-5xl lg:text-5xl xl:text-6xl text-sonikra-text-primary tracking-tight leading-[1.15] mb-6 wrap-break-word">
            Conectando desenvolvimento neurofuncional e sensibilidade sonora.
          </h1>

          {/* Description Média (Para Sobre / Hero Section) */}
          <p className="font-atkinson text-base sm:text-lg text-sonikra-text-secondary leading-relaxed max-w-3xl mx-auto mb-8">
            O Sonikra é um ecossistema digital desenvolvido para <strong>musicoterapeutas</strong>,{' '}
            <strong>instituições de educação especial</strong> e <strong>cuidadores</strong>. A plataforma
            disponibiliza trilhas interativas de estímulo sonoro calibradas para evitar sobrecarga
            sensorial, adaptando frequências, andamento e escalas harmônicas em tempo real, com interfaces
            sob medida para o aluno, o tutor e o profissional clínico.
          </p>

          {/* Hero CTAs */}
          <div className="flex flex-wrap items-center justify-center gap-3.5 mb-10">
            <button
              onClick={() => setIsLoginModalOpen(true)}
              className="px-6 py-3.5 rounded-2xl bg-[#21432D] text-white text-sm font-lexend font-bold hover:bg-[#183322] transition-all flex items-center gap-2.5 shadow-md cursor-pointer group"
            >
              <Lock className="w-4 h-4 text-[#A5D1AF]" />
              <span>Entrar no Sistema (Login &amp; Senha)</span>
              <ArrowRight className="w-4 h-4 text-[#A5D1AF] group-hover:translate-x-1 transition-transform" />
            </button>

            <button
              onClick={() => scrollToSection('solicitar-servico')}
              className="px-6 py-3.5 rounded-2xl bg-white border border-[#D8CEBF] text-sm font-lexend font-bold text-[#2E2820] hover:bg-[#FAF5EE] transition-all flex items-center gap-2 shadow-xs cursor-pointer"
            >
              <Building className="w-4 h-4 text-[#3E674B]" />
              <span>Solicitar Serviço / Demonstração</span>
            </button>

            <button
              onClick={() => setActiveView('prado')}
              className="px-5 py-3.5 rounded-2xl bg-[#EAF3EC] border border-[#7CA787] text-sm font-lexend font-semibold text-[#21432D] hover:bg-[#D5EAD9] transition-all flex items-center gap-2 cursor-pointer shadow-xs"
              title="Abrir o Prado Sensorial com estímulos visuais e sonoros"
            >
              <Sparkles className="w-4 h-4 text-[#3E674B]" />
              <span>Experimentar Prado Sensorial</span>
            </button>
          </div>

          {/* Real-time Safeguard & Telemetry Proof Bar */}
          <div className="inline-flex flex-wrap items-center justify-center gap-3 sm:gap-5 p-3 sm:px-6 bg-sonikra-bg-surface rounded-2xl border border-sonikra-border-subtle text-xs text-sonikra-text-secondary shadow-xs max-w-full">
            <span className="flex items-center gap-1.5 font-semibold text-sonikra-accent-primary">
              <ShieldCheck className="w-4 h-4 text-sonikra-accent-primary" />
              Limiter Fixo a &le;65 dBA
            </span>
            <span className="hidden sm:inline text-sonikra-border-strong">&bull;</span>
            <span className="flex items-center gap-1.5 font-semibold text-sonikra-ai-primary">
              <Activity className="w-4 h-4 text-sonikra-ai-primary" />
              Telemetria de Latência em Tempo Real
            </span>
            <span className="hidden sm:inline text-sonikra-border-strong">&bull;</span>
            <span className="flex items-center gap-1.5 font-semibold text-sonikra-success">
              <Award className="w-4 h-4 text-sonikra-success" />
              Conformidade NMT &bull; WFMT &bull; LGPD
            </span>
          </div>
        </div>
      </header>

      {/* ========================================================================= */}
      {/* 3. INTERACTIVE SENSORY PREVIEW WIDGET                                     */}
      {/* ========================================================================= */}
      <section id="amostra-sonora" className="py-14 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto w-full min-w-0">
        <div className="bg-[#FAF5EE] rounded-3xl sm:rounded-[2.5rem] p-5 sm:p-8 lg:p-10 border border-[#E8E1DA] tactile-card overflow-hidden">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-6 pb-6 border-b border-[#E8E1DA]">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <span className="text-xs font-lexend font-bold uppercase tracking-wider text-[#3E674B] flex items-center gap-1.5">
                  <Volume2 className="w-4 h-4 text-[#3E674B]" />
                  Amostra Sensorial Ao Vivo
                </span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#E2F1E6] text-[#21432D] font-bold">
                  Zero Dissonância
                </span>
              </div>
              <h2 className="font-lexend font-bold text-xl sm:text-2xl text-[#1E1B17]">
                Toque nos pads abaixo e sinta a ausência de notas erradas
              </h2>
              <p className="text-xs text-[#635F59] mt-0.5">
                Escala pentatônica acústica em 64 BPM calibrada para autorregulação e conforto sensorial.
              </p>
            </div>

            <div className="flex items-center gap-2 p-2 bg-[#F2EFEB] rounded-xl border border-[#E0D9D1] text-xs font-mono text-[#3E674B]">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
              <span>58 dBA Monitorado</span>
            </div>
          </div>

          {/* Interactive Pad Buttons */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5 mb-6">
            {[
              { idx: 0, nome: 'Gota de Chuva', timbre: 'Madeira Macia', nota: 'Dó (C4)', cor: 'border-[#7CA787]' },
              { idx: 1, nome: 'Brisa Serena', timbre: 'Flauta Doce', nota: 'Ré (D4)', cor: 'border-[#6CACE4]' },
              { idx: 2, nome: 'Raio de Sol', timbre: 'Handpan Tátil', nota: 'Mi (E4)', cor: 'border-[#E2A752]' },
              { idx: 3, nome: 'Calmaria Noturna', timbre: 'Cerâmica Serena', nota: 'Sol (G4)', cor: 'border-[#B4A0E5]' },
            ].map((pad) => (
              <button
                key={pad.idx}
                onClick={() => handlePlayPad(pad.idx, pad.nome)}
                className={`p-4 sm:p-5 rounded-2xl border text-left transition-all cursor-pointer relative overflow-hidden min-w-0 tactile-pad ${
                  activePadIndex === pad.idx
                    ? 'bg-[#E8F3EA] border-[#3E674B] scale-95 shadow-inner'
                    : 'bg-white border-[#D8CEBF] hover:bg-[#FAF5EE] hover:border-[#7CA787]'
                }`}
              >
                <div className="w-8 h-8 rounded-xl bg-[#FAF5EE] border border-[#E8E1DA] flex items-center justify-center text-[#3E674B] mb-3">
                  <Play className="w-4 h-4 fill-[#3E674B]" />
                </div>
                <strong className="font-lexend font-bold text-sm text-[#1E1B17] block wrap-break-word">
                  {pad.nome}
                </strong>
                <span className="text-[11px] text-[#727971] block mt-0.5 font-atkinson wrap-break-word">
                  {pad.timbre}
                </span>
                <span className="text-[10px] font-mono text-[#3E674B] font-semibold mt-2 block">
                  {pad.nota}
                </span>
              </button>
            ))}
          </div>

          {/* Live Feedback Footer */}
          <div className="p-3.5 rounded-2xl bg-[#F2EFEB] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2.5 text-xs mb-8 overflow-hidden">
            <span className="text-[#414942] font-medium flex items-center gap-2 min-w-0 wrap-break-word">
              <CheckCircle2 className="w-4 h-4 text-[#3E674B] shrink-0" />
              <span className="wrap-break-word">{lastPlayedNote}</span>
            </span>

            <span className="text-[11px] text-[#727971] wrap-break-word">
              Filtro ativo: corte de harmônicos estridentes acima de 4.2 kHz
            </span>
          </div>

          {/* ========================================================================= */}
          {/* VITRINE DOS 10 TONS MUSICAIS DE DIFERENTES ESTILOS (ESTÍMULO CLÍNICO)    */}
          {/* ========================================================================= */}
          <div className="pt-6 border-t border-[#E8E1DA]">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <span className="text-xs font-lexend font-bold uppercase tracking-wider text-[#126397] flex items-center gap-1.5">
                    <Music className="w-4 h-4 text-[#126397] shrink-0" />
                    10 Estilos Sonoros Terapêuticos
                  </span>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-300 font-extrabold uppercase">
                    Novo Catálogo NMT
                  </span>
                </div>
                <h3 className="font-lexend font-bold text-lg text-[#1E1B17]">
                  Experimente cada estilo sonoro com 1 toque
                </h3>
              </div>

              <button
                onClick={() => setActiveView('modulation')}
                className="inline-flex items-center gap-1.5 text-xs font-lexend font-bold text-[#126397] hover:underline cursor-pointer shrink-0"
              >
                <span>Abrir Console de Modulação</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-1 xs:grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
              {THERAPEUTIC_TONES_CATALOG.map((tone) => {
                const isPlayingThisTone = activeToneSampleId === tone.id;
                return (
                  <button
                    key={tone.id}
                    onClick={() => handlePlayToneSample(tone)}
                    className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between shadow-2xs group min-w-0 overflow-hidden ${
                      isPlayingThisTone
                        ? 'bg-[#E4F1FA] border-[#126397] ring-2 ring-[#126397]/20 scale-95'
                        : 'bg-white border-[#D8CEBF] hover:bg-[#FAF5EE] hover:border-[#126397]/50'
                    }`}
                    title={`Ouvir ${tone.nome} - Estilo ${tone.estilo}`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <span className="text-2xl shrink-0">{tone.emoji}</span>
                        <div
                          className={`w-6 h-6 rounded-lg flex items-center justify-center transition-colors shrink-0 ${
                            isPlayingThisTone
                              ? 'bg-[#126397] text-white'
                              : 'bg-[#F2EFEB] text-[#126397] group-hover:bg-[#126397] group-hover:text-white'
                          }`}
                        >
                          <Play className="w-3 h-3 fill-current" />
                        </div>
                      </div>

                      <strong className="font-lexend font-bold text-xs text-[#1E1B17] block leading-tight wrap-break-word">
                        {tone.nome}
                      </strong>
                      <span className="text-[10px] text-[#126397] font-semibold block mt-0.5 leading-tight wrap-break-word">
                        {tone.estilo}
                      </span>
                    </div>

                    <div className="mt-3 pt-2 border-t border-[#F0ECE4] min-w-0">
                      <span className="text-[10px] text-[#727971] block leading-snug line-clamp-2 wrap-break-word">
                        {tone.tagDestaque}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>


      {/* ========================================================================= */}
      {/* 4. OS 4 PILARES DE DESTAQUE                                               */}
      {/* ========================================================================= */}
      <section id="pilares" className="py-16 px-4 sm:px-8 border-t border-sonikra-border-subtle bg-sonikra-bg-section-alt">
        <div className="max-w-6xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-lexend font-bold uppercase tracking-wider text-[#3E674B] block mb-2">
              Fundamentos Neurocientíficos
            </span>
            <h2 className="font-lexend font-bold text-3xl sm:text-4xl text-[#1E1B17]">
              Os 4 Pilares da Plataforma Sonikra
            </h2>
            <p className="text-sm text-[#554E45] mt-2">
              Arquitetada a partir de evidências clínicas de Musicoterapia Neurológica (NMT) e análise comportamental aplicada.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Pilar 1 */}
            <div className="bg-white rounded-3xl sm:rounded-4xl p-6 sm:p-7 border border-[#E8E1DA] shadow-xs flex flex-col justify-between hover:border-[#7CA787] transition-all min-w-0 overflow-hidden">
              <div className="min-w-0">
                <div className="w-12 h-12 rounded-2xl bg-[#E2F1E6] text-[#21432D] flex items-center justify-center font-bold text-lg mb-4 border border-[#7CA787]/30">
                  <ShieldCheck className="w-6 h-6 text-[#3E674B]" />
                </div>
                <h3 className="font-lexend font-bold text-lg text-[#1E1B17] mb-2 wrap-break-word">
                  1. Estímulo Sensorial Seguro
                </h3>
                <p className="text-xs sm:text-sm text-[#554E45] leading-relaxed wrap-break-word">
                  Atividades musicais baseadas em <strong>escalas pentatônicas</strong> e <strong>timbres suaves</strong> (madeira macia, flauta doce, handpan), desenhadas para estimular o neurodesenvolvimento sem desencadear crises de hipersensibilidade auditiva. Conta com limiter fixo em &le;65 dBA e envelopes anti-sobressalto.
                </p>
              </div>
              <div className="mt-5 pt-4 border-t border-[#F2EFEB] text-[11px] text-[#3E674B] font-semibold flex flex-wrap items-center gap-1.5">
                <Check className="w-3.5 h-3.5 shrink-0" />
                <span>Zero notas erradas &bull; Zero transientes agressivos</span>
              </div>
            </div>

            {/* Pilar 2 */}
            <div className="bg-white rounded-3xl sm:rounded-4xl p-6 sm:p-7 border border-[#E8E1DA] shadow-xs flex flex-col justify-between hover:border-[#7CA787] transition-all min-w-0 overflow-hidden">
              <div className="min-w-0">
                <div className="w-12 h-12 rounded-2xl bg-[#E4F1FA] text-[#126397] flex items-center justify-center font-bold text-lg mb-4 border border-[#6CACE4]/30">
                  <Activity className="w-6 h-6 text-[#126397]" />
                </div>
                <h3 className="font-lexend font-bold text-lg text-[#1E1B17] mb-2 wrap-break-word">
                  2. Telemetria de Resposta Motora
                </h3>
                <p className="text-xs sm:text-sm text-[#554E45] leading-relaxed wrap-break-word">
                  Registro automático de <strong>tempo de reação (latência em ms)</strong>, <strong>desvio padrão de consistência (&sigma;)</strong>, precisão de ritmo ao metrônomo e engajamento temporal a cada interação física ou ao toque. Permite demonstrar avanços reais de velocidade de resposta.
                </p>
              </div>
              <div className="mt-5 pt-4 border-t border-[#F2EFEB] text-[11px] text-[#126397] font-semibold flex flex-wrap items-center gap-1.5">
                <Check className="w-3.5 h-3.5 shrink-0" />
                <span>Aferição contínua &bull; Gráficos longitudinais Recharts</span>
              </div>
            </div>

            {/* Pilar 3 */}
            <div className="bg-white rounded-3xl sm:rounded-4xl p-6 sm:p-7 border border-[#E8E1DA] shadow-xs flex flex-col justify-between hover:border-[#7CA787] transition-all min-w-0 overflow-hidden">
              <div className="min-w-0">
                <div className="w-12 h-12 rounded-2xl bg-[#EEE8F9] text-[#665493] flex items-center justify-center font-bold text-lg mb-4 border border-[#B4A0E5]/30">
                  <FileText className="w-6 h-6 text-[#665493]" />
                </div>
                <h3 className="font-lexend font-bold text-lg text-[#1E1B17] mb-2 wrap-break-word">
                  3. Laudos Inteligentes com IA
                </h3>
                <p className="text-xs sm:text-sm text-[#554E45] leading-relaxed wrap-break-word">
                  Conversão instantânea de dados técnicos brutos em <strong>relatórios legíveis para o prontuário do terapeuta</strong> e <strong>orientações acolhedoras para os tutores</strong>. Suporta exportação vetorial de laudos oficiais em PDF estruturado, com assinatura e conformidade técnica NMT.
                </p>
              </div>
              <div className="mt-5 pt-4 border-t border-[#F2EFEB] text-[11px] text-[#665493] font-semibold flex flex-wrap items-center gap-1.5">
                <Check className="w-3.5 h-3.5 shrink-0" />
                <span>Linguagem afirmativa neurodivergente &bull; Download em PDF</span>
              </div>
            </div>

            {/* Pilar 4 */}
            <div className="bg-white rounded-3xl sm:rounded-4xl p-6 sm:p-7 border border-[#E8E1DA] shadow-xs flex flex-col justify-between hover:border-[#7CA787] transition-all min-w-0 overflow-hidden">
              <div className="min-w-0">
                <div className="w-12 h-12 rounded-2xl bg-[#FDF4E5] text-[#6C4B18] flex items-center justify-center font-bold text-lg mb-4 border border-[#E2A752]/30">
                  <Users className="w-6 h-6 text-[#6C4B18]" />
                </div>
                <h3 className="font-lexend font-bold text-lg text-[#1E1B17] mb-2 wrap-break-word">
                  4. Ecossistema Integrado (RBAC)
                </h3>
                <p className="text-xs sm:text-sm text-[#554E45] leading-relaxed wrap-break-word">
                  Espaços exclusivos e sob medida com controle de acesso para <strong>Administradores</strong>, <strong>Musicoterapeutas</strong>, <strong>Familiares/Cuidadores</strong> e <strong>Alunos/Praticantes</strong>. Cada participante acessa exatamente as ferramentas que precisa, mantendo a privacidade e a segurança LGPD.
                </p>
              </div>
              <div className="mt-5 pt-4 border-t border-[#F2EFEB] text-[11px] text-[#6C4B18] font-semibold flex flex-wrap items-center gap-1.5">
                <Check className="w-3.5 h-3.5 shrink-0" />
                <span>4 perfis sob medida &bull; Dados protegidos em repouso</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 5. DESCRIÇÃO INSTITUCIONAL COMPLETA (SOBRE A PLATAFORMA)                  */}
      {/* ========================================================================= */}
      <section id="sobre" className="py-16 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto w-full min-w-0">
        <div className="bg-[#FAF5EE] rounded-3xl sm:rounded-[2.5rem] p-6 sm:p-10 lg:p-12 border border-[#E8E1DA] tactile-card overflow-hidden">
          <span className="text-xs font-lexend font-bold uppercase tracking-wider text-[#3E674B] block mb-2">
            Descrição Institucional Completa
          </span>
          <h2 className="font-lexend font-bold text-2xl sm:text-3xl text-[#1E1B17] mb-6 wrap-break-word">
            Uma ponte contínua de dados entre a clínica e a rotina do lar
          </h2>

          <div className="space-y-4 text-sm sm:text-base text-[#414942] leading-relaxed font-atkinson wrap-break-word">
            <p>
              O <strong>Sonikra</strong> é uma plataforma clínica-pedagógica desenvolvida para transformar a interação sonora em um instrumento objetivo de desenvolvimento, inclusão e autorregulação para pessoas com deficiência intelectual e condições do neurodesenvolvimento.
            </p>
            <p>
              Unindo princípios de <strong>neuroacústica</strong>, <strong>design universal acessível (WCAG AAA)</strong> e <strong>inteligência artificial</strong>, o sistema disponibiliza trilhas musicais interativas calibradas para respeitar a tolerância sensorial de cada indivíduo. Por meio de escalas harmônicas que eliminam a dissonância e a sensação de erro, o praticante desenvolve coordenação motora, foco e percepção temporal em um ambiente seguro e acolhedor.
            </p>
            <p>
              Para musicoterapeutas e instituições especializadas, o Sonikra atua como uma ponte de dados contínua entre a clínica e a rotina do lar. Sua engine de telemetria registra parâmetros precisos de resposta motora e sincronismo rítmico, enquanto modelos de inteligência artificial sintetizam essas interações em laudos analíticos objetivos — permitindo que o profissional acompanhe a evolução longitudinal do paciente, ajuste parâmetros sonoros em tempo real e integre cuidadores e familiares no processo terapêutico.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-8 pt-8 border-t border-[#E8E1DA]">
            <div className="p-4 rounded-2xl bg-white border border-[#E0D9D1] min-w-0 overflow-hidden">
              <strong className="font-lexend text-sm text-[#1E1B17] block mb-1 wrap-break-word">
                Na Clínica
              </strong>
              <span className="text-xs text-[#635F59] block wrap-break-word">
                Calibração precisa de BPM, timbres acolhedores e mapeamento basal de latência motora.
              </span>
            </div>

            <div className="p-4 rounded-2xl bg-white border border-[#E0D9D1] min-w-0 overflow-hidden">
              <strong className="font-lexend text-sm text-[#1E1B17] block mb-1 wrap-break-word">
                No Lar
              </strong>
              <span className="text-xs text-[#635F59] block wrap-break-word">
                Sessões curtas diárias de 5 a 8 minutos, sem estresse nem exigência rígida de desempenho.
              </span>
            </div>

            <div className="p-4 rounded-2xl bg-white border border-[#E0D9D1] min-w-0 overflow-hidden">
              <strong className="font-lexend text-sm text-[#1E1B17] block mb-1 wrap-break-word">
                No Prontuário
              </strong>
              <span className="text-xs text-[#635F59] block wrap-break-word">
                Laudos estruturados com IA, gráficos de evolução de latência e exportação oficial em PDF.
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 6. ECOSSISTEMA MULTIDISCIPLINAR (PARA QUEM É)                            */}
      {/* ========================================================================= */}
      <section id="ecossistema" className="py-16 px-4 sm:px-8 border-t border-sonikra-border-subtle bg-sonikra-bg-section-alt">
        <div className="max-w-6xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-lexend font-bold uppercase tracking-wider text-[#3E674B] block mb-2">
              Ambientes Sob Medida (RBAC)
            </span>
            <h2 className="font-lexend font-bold text-3xl sm:text-4xl text-[#1E1B17]">
              Projetado para cada ator do processo terapêutico
            </h2>
            <p className="text-sm text-[#554E45] mt-2">
              Interfaces desenhadas com linguagem, contraste e ferramentas específicas para cada perfil.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {/* Card 1: Terapeuta */}
            <div className="bg-white rounded-3xl p-5 sm:p-6 border border-[#E8E1DA] shadow-xs flex flex-col justify-between min-w-0 overflow-hidden">
              <div className="min-w-0">
                <div className="w-10 h-10 rounded-xl bg-[#E2F1E6] text-[#21432D] flex items-center justify-center font-bold mb-3">
                  <Stethoscope className="w-5 h-5 text-[#3E674B]" />
                </div>
                <h3 className="font-lexend font-bold text-base text-[#1E1B17] mb-1 wrap-break-word">
                  Musicoterapeutas
                </h3>
                <p className="text-xs text-[#554E45] leading-relaxed mb-4 wrap-break-word">
                  Painel clínico completo, modulação de BPM e timbres ao vivo, histórico de coorte, telemetria de latência motora e geração de laudos em PDF.
                </p>
              </div>
              <button
                onClick={() => setIsLoginModalOpen(true)}
                className="w-full min-h-[44px] py-2.5 px-3 rounded-xl bg-[#FAF5EE] border border-[#D8CEBF] text-xs font-lexend font-bold text-[#2E2820] hover:bg-[#3E674B] hover:text-white transition-all cursor-pointer text-center flex items-center justify-center gap-1.5 shadow-xs"
              >
                <Lock className="w-3 h-3 shrink-0" />
                <span>Acessar Painel Clínico &rarr;</span>
              </button>
            </div>

            {/* Card 2: Cuidador */}
            <div className="bg-white rounded-3xl p-5 sm:p-6 border border-[#E8E1DA] shadow-xs flex flex-col justify-between min-w-0 overflow-hidden">
              <div className="min-w-0">
                <div className="w-10 h-10 rounded-xl bg-[#E4F1FA] text-[#126397] flex items-center justify-center font-bold mb-3">
                  <Heart className="w-5 h-5 text-[#126397]" />
                </div>
                <h3 className="font-lexend font-bold text-base text-[#1E1B17] mb-1 wrap-break-word">
                  Cuidadores &amp; Família
                </h3>
                <p className="text-xs text-[#554E45] leading-relaxed mb-4 wrap-break-word">
                  Portal com linguagem acolhedora, orientações diárias sem termos punitivos, registro de humor e início de sessões recomendadas.
                </p>
              </div>
              <button
                onClick={() => setIsLoginModalOpen(true)}
                className="w-full min-h-[44px] py-2.5 px-3 rounded-xl bg-[#FAF5EE] border border-[#D8CEBF] text-xs font-lexend font-bold text-[#2E2820] hover:bg-[#126397] hover:text-white transition-all cursor-pointer text-center flex items-center justify-center gap-1.5 shadow-xs"
              >
                <Lock className="w-3 h-3 shrink-0" />
                <span>Acessar Portal Cuidador &rarr;</span>
              </button>
            </div>

            {/* Card 3: Aluno */}
            <div className="bg-white rounded-3xl p-5 sm:p-6 border border-[#E8E1DA] shadow-xs flex flex-col justify-between min-w-0 overflow-hidden">
              <div className="min-w-0">
                <div className="w-10 h-10 rounded-xl bg-[#FDF4E5] text-[#6C4B18] flex items-center justify-center font-bold mb-3">
                  <Sparkles className="w-5 h-5 text-[#6C4B18]" />
                </div>
                <h3 className="font-lexend font-bold text-base text-[#1E1B17] mb-1 wrap-break-word">
                  Alunos &amp; Praticantes
                </h3>
                <p className="text-xs text-[#554E45] leading-relaxed mb-4 wrap-break-word">
                  Prado Sensorial com resposta tátil e visual orgânica, ausência de nota errada, flores e gotas suaves que respondem ao toque com alegria.
                </p>
              </div>
              <button
                onClick={() => setIsLoginModalOpen(true)}
                className="w-full min-h-[44px] py-2.5 px-3 rounded-xl bg-[#FAF5EE] border border-[#D8CEBF] text-xs font-lexend font-bold text-[#2E2820] hover:bg-[#6C4B18] hover:text-white transition-all cursor-pointer text-center flex items-center justify-center gap-1.5 shadow-xs"
              >
                <Lock className="w-3 h-3 shrink-0" />
                <span>Entrar no Prado Sensorial &rarr;</span>
              </button>
            </div>

            {/* Card 4: Gestor */}
            <div className="bg-white rounded-3xl p-5 sm:p-6 border border-[#E8E1DA] shadow-xs flex flex-col justify-between min-w-0 overflow-hidden">
              <div className="min-w-0">
                <div className="w-10 h-10 rounded-xl bg-[#EEE8F9] text-[#665493] flex items-center justify-center font-bold mb-3">
                  <ShieldCheck className="w-5 h-5 text-[#665493]" />
                </div>
                <h3 className="font-lexend font-bold text-base text-[#1E1B17] mb-1 wrap-break-word">
                  Instituições &amp; APAEs
                </h3>
                <p className="text-xs text-[#554E45] leading-relaxed mb-4 wrap-break-word">
                  Governança clínica, gestão de múltiplas salas de atendimento, auditoria e conformidade técnica para editais de saúde e impacto social.
                </p>
              </div>
              <button
                onClick={() => setIsLoginModalOpen(true)}
                className="w-full min-h-[44px] py-2.5 px-3 rounded-xl bg-[#FAF5EE] border border-[#D8CEBF] text-xs font-lexend font-bold text-[#2E2820] hover:bg-[#665493] hover:text-white transition-all cursor-pointer text-center flex items-center justify-center gap-1.5 shadow-xs"
              >
                <Lock className="w-3 h-3 shrink-0" />
                <span>Gestão Institucional &rarr;</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 6.1 CATÁLOGO DE SERVIÇOS & PÁGINAS DEDICADAS (COM OBJETIVOS & NMT)        */}
      {/* ========================================================================= */}
      <section id="servicos-especializados" className="py-16 px-4 sm:px-8 border-t border-sonikra-border-subtle bg-sonikra-bg-base">
        <div className="max-w-6xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-lexend font-bold uppercase tracking-wider text-[#3E674B] block mb-2">
              Modalidades &amp; Programas Especializados
            </span>
            <h2 className="font-lexend font-bold text-3xl sm:text-4xl text-[#1E1B17]">
              Nossos Serviços em Musicoterapia Clínica
            </h2>
            <p className="text-xs sm:text-sm text-[#554E45] mt-2">
              Cada serviço conta com metodologia própria de NMT, diretrizes sensoriais e página dedicada de documentação. Selecione para explorar ou solicitar diretamente.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {CLINICAL_SERVICES.map((servico) => {
              return (
                <div
                  key={servico.id}
                  className="bg-[#FAF8F5] rounded-3xl p-5 border border-[#E8DFD5] shadow-xs flex flex-col justify-between hover:border-[#7CA787] hover:shadow-md transition-all group min-w-0 overflow-hidden"
                >
                  <div className="space-y-3 min-w-0">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[10px] font-lexend font-bold px-2.5 py-0.5 rounded-full bg-[#E2F1E6] text-[#21432D] border border-[#7CA787]/30 max-w-full wrap-break-word">
                        {servico.badge}
                      </span>
                      <span className="text-[10px] text-[#857E74] font-medium wrap-break-word">
                        {servico.category}
                      </span>
                    </div>

                    <div className="min-w-0">
                      <h3 className="font-lexend font-bold text-base text-[#1E1B17] group-hover:text-[#3E674B] transition-colors wrap-break-word">
                        {servico.title}
                      </h3>
                      <p className="text-[11px] font-lexend font-semibold text-[#3E674B] mt-0.5 line-clamp-2 wrap-break-word">
                        {servico.tagline}
                      </p>
                    </div>

                    <p className="text-xs text-[#554E45] leading-relaxed line-clamp-3 wrap-break-word">
                      {servico.shortDescription}
                    </p>

                    <div className="pt-2 border-t border-[#EAE3D9] space-y-1 min-w-0">
                      <span className="text-[10px] font-lexend font-bold text-[#857E74] uppercase block">
                        Destaques do Programa:
                      </span>
                      {servico.clinicalObjectives.slice(0, 2).map((obj, i) => (
                        <div key={i} className="flex items-start gap-1.5 text-[11px] text-[#414942] min-w-0">
                          <CheckCircle2 className="w-3 h-3 text-[#3E674B] shrink-0 mt-0.5" />
                          <span className="line-clamp-2 wrap-break-word min-w-0">{obj}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-[#EAE3D9] flex flex-col gap-2">
                    <button
                      onClick={() => openServiceDetail(servico.id)}
                      className="w-full min-h-[44px] py-2 px-3 rounded-xl bg-white border border-[#D8CEBF] text-xs font-lexend font-bold text-[#3E674B] hover:bg-[#F2FAF4] transition-all flex items-center justify-center gap-1.5 shadow-2xs cursor-pointer"
                    >
                      <BookOpen className="w-3.5 h-3.5 shrink-0" />
                      <span>Ver Metodologia &amp; Detalhes</span>
                    </button>
                    <button
                      onClick={() => {
                        setFormData((prev) => ({ ...prev, tipoServico: servico.formServiceName }));
                        const el = document.getElementById('formulario-solicitacao');
                        if (el) el.scrollIntoView({ behavior: 'smooth' });
                      }}
                      className="w-full min-h-[44px] py-2 px-3 rounded-xl bg-[#21432D] text-white text-xs font-lexend font-bold hover:bg-[#183322] transition-all flex items-center justify-center gap-1.5 shadow-2xs cursor-pointer"
                    >
                      <Send className="w-3.5 h-3.5 text-[#A5D1AF] shrink-0" />
                      <span>Solicitar Este Serviço</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 7. SOLICITAÇÃO DE SERVIÇO / DEMONSTRAÇÃO */}
      <ServiceRequestSection
        formData={formData as ServiceRequestFormState}
        setFormData={setFormData}
        isSearchingCepLanding={isSearchingCepLanding}
        formSubmitted={formSubmitted}
        protocolTicket={protocolTicket}
        isSubmitting={isSubmitting}
        emailDispatchInfo={emailDispatchInfo as EmailDispatchInfoState | null}
        onSubmit={handleSubmitRequest}
        onCepLookup={handleCepLookupLanding}
        onDateChange={handleDateChange}
        onCondicaoToggle={handleCondicaoToggle}
        onOpenLogin={() => setIsLoginModalOpen(true)}
        onResetForm={() => {
          setFormSubmitted(false);
          setFormData({
            nome: '',
            cargo: 'Musicoterapeuta',
            instituicao: '',
            email: '',
            telefoneCelular: '',
            telefoneFixo: '',
            cep: '',
            endereco: '',
            cidade: '',
            uf: '',
            dataNascimentoPraticante: '',
            idadeCalculada: null,
            tipoServico: 'Implantação Clínica Completa (Clínicas e Consultórios)',
            numPacientes: '6 a 20 praticantes',
            condicoes: ['TEA (Níveis 1, 2 ou 3)'],
            mensagem: '',
          });
        }}
      />

      {/* 8. QUICK LOGIN BAR & 9. FOOTER INSTITUCIONAL */}
      <LandingFooter
        onOpenLogin={() => setIsLoginModalOpen(true)}
        onScrollToSection={scrollToSection}
      />
    </div>
  );
};
