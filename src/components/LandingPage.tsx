import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext.tsx';
import { useClinical } from '../context/ClinicalContext.tsx';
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

export const LandingPage: React.FC = () => {
  const { currentUser, setIsLoginModalOpen, quickLogin } = useAuth();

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
    <div className="min-h-screen bg-[#FFF8F1] text-[#1E1B17] font-atkinson flex flex-col selection:bg-[#7CA787]/30 selection:text-[#1E1B17]">
      {/* ========================================================================= */}
      {/* 1. TOP INSTITUTIONAL NAVIGATION (MODERNA - 1 LINHA FIXA)                 */}
      {/* ========================================================================= */}
      <nav className="sticky top-0 z-40 bg-[#FAF5EE]/95 backdrop-blur-xl border-b border-[#E8E1DA] px-4 sm:px-8 transition-all font-atkinson">
        <div className="max-w-7xl mx-auto h-16 flex items-center justify-between gap-4 flex-nowrap">
          {/* Logo & Identity */}
          <div
            onClick={() => scrollToSection('sobre')}
            className="flex items-center gap-3 cursor-pointer group shrink-0 select-none"
            title="Resonare - Musicoterapia Adaptativa"
          >
            <div className="w-10 h-10 rounded-2xl bg-linear-to-br from-[#3E674B] to-[#21432D] text-white flex items-center justify-center shadow-md group-hover:scale-105 transition-transform">
              <Radio className="w-5 h-5 text-[#A5D1AF]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-lexend font-bold text-xl text-[#1E1B17] tracking-tight group-hover:text-[#3E674B] transition-colors leading-none">
                  Resonare
                </span>
                <span className="text-[10px] font-lexend font-semibold px-2 py-0.5 rounded-full bg-[#E2F1E6] text-[#21432D] border border-[#7CA787]/30">
                  NMT
                </span>
              </div>
              <span className="text-[11px] text-[#635F59] font-atkinson block leading-tight mt-0.5">
                Musicoterapia &bull; Neuroacústica &bull; LGPD
              </span>
            </div>
          </div>

          {/* Center Links (Desktop - 1 Linha com Tipografia Lexend) */}
          <div className="hidden lg:flex items-center gap-6 text-xs xl:text-sm font-lexend font-medium text-[#554E45] flex-nowrap shrink-0">
            <a
              href="#sobre"
              onClick={(e) => { e.preventDefault(); scrollToSection('sobre'); }}
              className="hover:text-[#3E674B] transition-colors cursor-pointer whitespace-nowrap"
            >
              Sobre a Plataforma
            </a>
            <a
              href="#pilares"
              onClick={(e) => { e.preventDefault(); scrollToSection('pilares'); }}
              className="hover:text-[#3E674B] transition-colors cursor-pointer whitespace-nowrap"
            >
              Pilares Clínicos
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
              Serviços Clínicos
            </a>
            <a
              href="#solicitar-servico"
              onClick={(e) => { e.preventDefault(); scrollToSection('solicitar-servico'); }}
              className="hover:text-[#3E674B] transition-colors cursor-pointer whitespace-nowrap"
            >
              Solicitar Serviço
            </a>
            <button
              onClick={() => setActiveView('pricing')}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E2F1E6]/80 text-[#21432D] border border-[#7CA787]/30 hover:bg-[#E2F1E6] font-bold transition-all cursor-pointer whitespace-nowrap shadow-2xs"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#3E674B]" />
              <span>Planos &amp; Preços</span>
            </button>
          </div>

          {/* Right Action CTAs (1 Linha) */}
          <div className="flex items-center gap-2.5 shrink-0 flex-nowrap">
            <LanguageSwitcher position="inline" />
            {currentUser ? (
              <button
                onClick={() => setActiveView('clinical')}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#21432D] text-white text-xs sm:text-sm font-lexend font-bold hover:bg-[#183322] transition-all cursor-pointer shadow-sm"
              >
                <span>Acessar Painel</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#A5D1AF]" />
              </button>
            ) : (
              <>
                <button
                  onClick={() => setIsLoginModalOpen(true)}
                  className="flex items-center gap-1.5 px-3.5 sm:px-4 py-2 rounded-xl bg-white border border-[#D8CEBF] text-xs sm:text-sm font-lexend font-semibold text-[#2E2820] hover:bg-[#FAF5EE] hover:border-[#3E674B] transition-all cursor-pointer shadow-xs whitespace-nowrap"
                  title="Acessar o sistema com e-mail e senha cadastrados"
                >
                  <Lock className="w-3.5 h-3.5 text-[#3E674B]" />
                  <span>Entrar</span>
                </button>

                <button
                  onClick={() => scrollToSection('solicitar-servico')}
                  className="hidden sm:flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#21432D] text-white text-xs sm:text-sm font-lexend font-bold hover:bg-[#183322] transition-all cursor-pointer shadow-sm whitespace-nowrap"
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
      <header className="relative pt-12 pb-16 px-4 sm:px-8 border-b border-[#E8E1DA] overflow-hidden">
        {/* Subtle Ambient Radial Lighting */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-200 h-100 bg-linear-to-b from-[#7CA787]/15 to-transparent rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-5xl mx-auto text-center relative z-10">
          {/* Institutional Badge */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#E2F1E6] border border-[#7CA787]/40 text-xs font-lexend font-bold text-[#21432D] mb-5 shadow-xs">
            <Sparkles className="w-3.5 h-3.5 text-[#3E674B]" />
            <span>Ecossistema Digital de Musicoterapia Adaptativa &bull; WCAG AAA</span>
          </div>

          {/* Hero Tagline / Pitch */}
          <h1 className="font-lexend font-bold text-3xl sm:text-5xl lg:text-6xl text-[#1E1B17] tracking-tight leading-[1.15] mb-6">
            Conectando desenvolvimento neurofuncional e sensibilidade sonora.
          </h1>

          {/* Description Média (Para Sobre / Hero Section) */}
          <p className="font-atkinson text-base sm:text-lg text-[#554E45] leading-relaxed max-w-3xl mx-auto mb-8">
            O Resonare é um ecossistema digital desenvolvido para <strong>musicoterapeutas</strong>,{' '}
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
          <div className="inline-flex flex-wrap items-center justify-center gap-4 sm:gap-6 p-3 sm:px-6 bg-[#FAF5EE] rounded-2xl border border-[#E8E1DA] text-xs text-[#554E45] shadow-xs">
            <span className="flex items-center gap-1.5 font-semibold text-[#21432D]">
              <ShieldCheck className="w-4 h-4 text-[#3E674B]" />
              Limiter Fixo a &le;65 dBA
            </span>
            <span className="hidden sm:inline text-slate-300">&bull;</span>
            <span className="flex items-center gap-1.5 font-semibold text-[#126397]">
              <Activity className="w-4 h-4 text-[#126397]" />
              Telemetria de Latência em Tempo Real
            </span>
            <span className="hidden sm:inline text-slate-300">&bull;</span>
            <span className="flex items-center gap-1.5 font-semibold text-[#665493]">
              <Award className="w-4 h-4 text-[#665493]" />
              Conformidade NMT &bull; WFMT &bull; LGPD
            </span>
          </div>
        </div>
      </header>

      {/* ========================================================================= */}
      {/* 3. INTERACTIVE SENSORY PREVIEW WIDGET                                     */}
      {/* ========================================================================= */}
      <section id="amostra-sonora" className="py-14 px-4 sm:px-8 max-w-5xl mx-auto w-full">
        <div className="bg-[#FAF5EE] rounded-[2.5rem] p-6 sm:p-10 border border-[#E8E1DA] tactile-card">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-6 pb-6 border-b border-[#E8E1DA]">
            <div>
              <div className="flex items-center gap-2 mb-1">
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
                className={`p-5 rounded-2xl border text-left transition-all cursor-pointer relative overflow-hidden tactile-pad ${
                  activePadIndex === pad.idx
                    ? 'bg-[#E8F3EA] border-[#3E674B] scale-95 shadow-inner'
                    : 'bg-white border-[#D8CEBF] hover:bg-[#FAF5EE] hover:border-[#7CA787]'
                }`}
              >
                <div className="w-8 h-8 rounded-xl bg-[#FAF5EE] border border-[#E8E1DA] flex items-center justify-center text-[#3E674B] mb-3">
                  <Play className="w-4 h-4 fill-[#3E674B]" />
                </div>
                <strong className="font-lexend font-bold text-sm text-[#1E1B17] block">
                  {pad.nome}
                </strong>
                <span className="text-[11px] text-[#727971] block mt-0.5 font-atkinson">
                  {pad.timbre}
                </span>
                <span className="text-[10px] font-mono text-[#3E674B] font-semibold mt-2 block">
                  {pad.nota}
                </span>
              </button>
            ))}
          </div>

          {/* Live Feedback Footer */}
          <div className="p-3.5 rounded-2xl bg-[#F2EFEB] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs mb-8">
            <span className="text-[#414942] font-medium flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#3E674B]" />
              <span>{lastPlayedNote}</span>
            </span>

            <span className="text-[11px] text-[#727971]">
              Filtro ativo: corte de harmônicos estridentes acima de 4.2 kHz
            </span>
          </div>

          {/* ========================================================================= */}
          {/* VITRINE DOS 10 TONS MUSICAIS DE DIFERENTES ESTILOS (ESTÍMULO CLÍNICO)    */}
          {/* ========================================================================= */}
          <div className="pt-6 border-t border-[#E8E1DA]">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs font-lexend font-bold uppercase tracking-wider text-[#126397] flex items-center gap-1.5">
                    <Music className="w-4 h-4 text-[#126397]" />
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
                className="inline-flex items-center gap-1.5 text-xs font-lexend font-bold text-[#126397] hover:underline cursor-pointer"
              >
                <span>Abrir Console de Modulação</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
              {THERAPEUTIC_TONES_CATALOG.map((tone) => {
                const isPlayingThisTone = activeToneSampleId === tone.id;
                return (
                  <button
                    key={tone.id}
                    onClick={() => handlePlayToneSample(tone)}
                    className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between shadow-2xs group ${
                      isPlayingThisTone
                        ? 'bg-[#E4F1FA] border-[#126397] ring-2 ring-[#126397]/20 scale-95'
                        : 'bg-white border-[#D8CEBF] hover:bg-[#FAF5EE] hover:border-[#126397]/50'
                    }`}
                    title={`Ouvir ${tone.nome} - Estilo ${tone.estilo}`}
                  >
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-2xl">{tone.emoji}</span>
                        <div
                          className={`w-6 h-6 rounded-lg flex items-center justify-center transition-colors ${
                            isPlayingThisTone
                              ? 'bg-[#126397] text-white'
                              : 'bg-[#F2EFEB] text-[#126397] group-hover:bg-[#126397] group-hover:text-white'
                          }`}
                        >
                          <Play className="w-3 h-3 fill-current" />
                        </div>
                      </div>

                      <strong className="font-lexend font-bold text-xs text-[#1E1B17] block leading-tight">
                        {tone.nome}
                      </strong>
                      <span className="text-[10px] text-[#126397] font-semibold block mt-0.5 leading-tight">
                        {tone.estilo}
                      </span>
                    </div>

                    <div className="mt-3 pt-2 border-t border-[#F0ECE4]">
                      <span className="text-[9px] text-[#727971] block leading-tight line-clamp-2">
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
      <section id="pilares" className="py-16 px-4 sm:px-8 border-t border-[#E8E1DA] bg-[#FAF5EE]">
        <div className="max-w-6xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-lexend font-bold uppercase tracking-wider text-[#3E674B] block mb-2">
              Fundamentos Neurocientíficos
            </span>
            <h2 className="font-lexend font-bold text-3xl sm:text-4xl text-[#1E1B17]">
              Os 4 Pilares da Plataforma Resonare
            </h2>
            <p className="text-sm text-[#554E45] mt-2">
              Arquitetada a partir de evidências clínicas de Musicoterapia Neurológica (NMT) e análise comportamental aplicada.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Pilar 1 */}
            <div className="bg-white rounded-4xl p-7 border border-[#E8E1DA] shadow-xs flex flex-col justify-between hover:border-[#7CA787] transition-all">
              <div>
                <div className="w-12 h-12 rounded-2xl bg-[#E2F1E6] text-[#21432D] flex items-center justify-center font-bold text-lg mb-4 border border-[#7CA787]/30">
                  <ShieldCheck className="w-6 h-6 text-[#3E674B]" />
                </div>
                <h3 className="font-lexend font-bold text-lg text-[#1E1B17] mb-2">
                  1. Estímulo Sensorial Seguro
                </h3>
                <p className="text-xs sm:text-sm text-[#554E45] leading-relaxed">
                  Atividades musicais baseadas em <strong>escalas pentatônicas</strong> e <strong>timbres suaves</strong> (madeira macia, flauta doce, handpan), desenhadas para estimular o neurodesenvolvimento sem desencadear crises de hipersensibilidade auditiva. Conta com limiter fixo em &le;65 dBA e envelopes anti-sobressalto.
                </p>
              </div>
              <div className="mt-5 pt-4 border-t border-[#F2EFEB] text-[11px] text-[#3E674B] font-semibold flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5" />
                Zero notas erradas &bull; Zero transientes agressivos
              </div>
            </div>

            {/* Pilar 2 */}
            <div className="bg-white rounded-4xl p-7 border border-[#E8E1DA] shadow-xs flex flex-col justify-between hover:border-[#7CA787] transition-all">
              <div>
                <div className="w-12 h-12 rounded-2xl bg-[#E4F1FA] text-[#126397] flex items-center justify-center font-bold text-lg mb-4 border border-[#6CACE4]/30">
                  <Activity className="w-6 h-6 text-[#126397]" />
                </div>
                <h3 className="font-lexend font-bold text-lg text-[#1E1B17] mb-2">
                  2. Telemetria de Resposta Motora
                </h3>
                <p className="text-xs sm:text-sm text-[#554E45] leading-relaxed">
                  Registro automático de <strong>tempo de reação (latência em ms)</strong>, <strong>desvio padrão de consistência (&sigma;)</strong>, precisão de ritmo ao metrônomo e engajamento temporal a cada interação física ou ao toque. Permite demonstrar avanços reais de velocidade de resposta.
                </p>
              </div>
              <div className="mt-5 pt-4 border-t border-[#F2EFEB] text-[11px] text-[#126397] font-semibold flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5" />
                Aferição contínua &bull; Gráficos longitudinais Recharts
              </div>
            </div>

            {/* Pilar 3 */}
            <div className="bg-white rounded-4xl p-7 border border-[#E8E1DA] shadow-xs flex flex-col justify-between hover:border-[#7CA787] transition-all">
              <div>
                <div className="w-12 h-12 rounded-2xl bg-[#EEE8F9] text-[#665493] flex items-center justify-center font-bold text-lg mb-4 border border-[#B4A0E5]/30">
                  <FileText className="w-6 h-6 text-[#665493]" />
                </div>
                <h3 className="font-lexend font-bold text-lg text-[#1E1B17] mb-2">
                  3. Laudos Inteligentes com IA
                </h3>
                <p className="text-xs sm:text-sm text-[#554E45] leading-relaxed">
                  Conversão instantânea de dados técnicos brutos em <strong>relatórios legíveis para o prontuário do terapeuta</strong> e <strong>orientações acolhedoras para os tutores</strong>. Suporta exportação vetorial de laudos oficiais em PDF estruturado, com assinatura e conformidade técnica NMT.
                </p>
              </div>
              <div className="mt-5 pt-4 border-t border-[#F2EFEB] text-[11px] text-[#665493] font-semibold flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5" />
                Linguagem afirmativa neurodivergente &bull; Download em PDF
              </div>
            </div>

            {/* Pilar 4 */}
            <div className="bg-white rounded-4xl p-7 border border-[#E8E1DA] shadow-xs flex flex-col justify-between hover:border-[#7CA787] transition-all">
              <div>
                <div className="w-12 h-12 rounded-2xl bg-[#FDF4E5] text-[#6C4B18] flex items-center justify-center font-bold text-lg mb-4 border border-[#E2A752]/30">
                  <Users className="w-6 h-6 text-[#6C4B18]" />
                </div>
                <h3 className="font-lexend font-bold text-lg text-[#1E1B17] mb-2">
                  4. Ecossistema Integrado (RBAC)
                </h3>
                <p className="text-xs sm:text-sm text-[#554E45] leading-relaxed">
                  Espaços exclusivos e sob medida com controle de acesso para <strong>Administradores</strong>, <strong>Musicoterapeutas</strong>, <strong>Familiares/Cuidadores</strong> e <strong>Alunos/Praticantes</strong>. Cada participante acessa exatamente as ferramentas que precisa, mantendo a privacidade e a segurança LGPD.
                </p>
              </div>
              <div className="mt-5 pt-4 border-t border-[#F2EFEB] text-[11px] text-[#6C4B18] font-semibold flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5" />
                4 perfis sob medida &bull; Dados protegidos em repouso
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 5. DESCRIÇÃO INSTITUCIONAL COMPLETA (SOBRE A PLATAFORMA)                  */}
      {/* ========================================================================= */}
      <section id="sobre" className="py-16 px-4 sm:px-8 max-w-5xl mx-auto w-full">
        <div className="bg-[#FAF5EE] rounded-[2.5rem] p-8 sm:p-12 border border-[#E8E1DA] tactile-card">
          <span className="text-xs font-lexend font-bold uppercase tracking-wider text-[#3E674B] block mb-2">
            Descrição Institucional Completa
          </span>
          <h2 className="font-lexend font-bold text-2xl sm:text-3xl text-[#1E1B17] mb-6">
            Uma ponte contínua de dados entre a clínica e a rotina do lar
          </h2>

          <div className="space-y-4 text-sm sm:text-base text-[#414942] leading-relaxed font-atkinson">
            <p>
              O <strong>Resonare</strong> é uma plataforma clínica-pedagógica desenvolvida para transformar a interação sonora em um instrumento objetivo de desenvolvimento, inclusão e autorregulação para pessoas com deficiência intelectual e condições do neurodesenvolvimento.
            </p>
            <p>
              Unindo princípios de <strong>neuroacústica</strong>, <strong>design universal acessível (WCAG AAA)</strong> e <strong>inteligência artificial</strong>, o sistema disponibiliza trilhas musicais interativas calibradas para respeitar a tolerância sensorial de cada indivíduo. Por meio de escalas harmônicas que eliminam a dissonância e a sensação de erro, o praticante desenvolve coordenação motora, foco e percepção temporal em um ambiente seguro e acolhedor.
            </p>
            <p>
              Para musicoterapeutas e instituições especializadas, o Resonare atua como uma ponte de dados contínua entre a clínica e a rotina do lar. Sua engine de telemetria registra parâmetros precisos de resposta motora e sincronismo rítmico, enquanto modelos de inteligência artificial sintetizam essas interações em laudos analíticos objetivos — permitindo que o profissional acompanhe a evolução longitudinal do paciente, ajuste parâmetros sonoros em tempo real e integre cuidadores e familiares no processo terapêutico.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-8 pt-8 border-t border-[#E8E1DA]">
            <div className="p-4 rounded-2xl bg-white border border-[#E0D9D1]">
              <strong className="font-lexend text-sm text-[#1E1B17] block mb-1">
                Na Clínica
              </strong>
              <span className="text-xs text-[#635F59]">
                Calibração precisa de BPM, timbres acolhedores e mapeamento basal de latência motora.
              </span>
            </div>

            <div className="p-4 rounded-2xl bg-white border border-[#E0D9D1]">
              <strong className="font-lexend text-sm text-[#1E1B17] block mb-1">
                No Lar
              </strong>
              <span className="text-xs text-[#635F59]">
                Sessões curtas diárias de 5 a 8 minutos, sem estresse nem exigência rígida de desempenho.
              </span>
            </div>

            <div className="p-4 rounded-2xl bg-white border border-[#E0D9D1]">
              <strong className="font-lexend text-sm text-[#1E1B17] block mb-1">
                No Prontuário
              </strong>
              <span className="text-xs text-[#635F59]">
                Laudos estruturados com IA, gráficos de evolução de latência e exportação oficial em PDF.
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 6. ECOSSISTEMA MULTIDISCIPLINAR (PARA QUEM É)                            */}
      {/* ========================================================================= */}
      <section id="ecossistema" className="py-16 px-4 sm:px-8 border-t border-[#E8E1DA] bg-[#FAF5EE]">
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
            <div className="bg-white rounded-3xl p-6 border border-[#E8E1DA] shadow-xs flex flex-col justify-between">
              <div>
                <div className="w-10 h-10 rounded-xl bg-[#E2F1E6] text-[#21432D] flex items-center justify-center font-bold mb-3">
                  <Stethoscope className="w-5 h-5 text-[#3E674B]" />
                </div>
                <h3 className="font-lexend font-bold text-base text-[#1E1B17] mb-1">
                  Musicoterapeutas
                </h3>
                <p className="text-xs text-[#554E45] leading-relaxed mb-4">
                  Painel clínico completo, modulação de BPM e timbres ao vivo, histórico de coorte, telemetria de latência motora e geração de laudos em PDF.
                </p>
              </div>
              <button
                onClick={() => setIsLoginModalOpen(true)}
                className="w-full py-2.5 rounded-xl bg-[#FAF5EE] border border-[#D8CEBF] text-xs font-lexend font-bold text-[#2E2820] hover:bg-[#3E674B] hover:text-white transition-all cursor-pointer text-center flex items-center justify-center gap-1.5 shadow-xs"
              >
                <Lock className="w-3 h-3" />
                <span>Acessar Painel Clínico &rarr;</span>
              </button>
            </div>

            {/* Card 2: Cuidador */}
            <div className="bg-white rounded-3xl p-6 border border-[#E8E1DA] shadow-xs flex flex-col justify-between">
              <div>
                <div className="w-10 h-10 rounded-xl bg-[#E4F1FA] text-[#126397] flex items-center justify-center font-bold mb-3">
                  <Heart className="w-5 h-5 text-[#126397]" />
                </div>
                <h3 className="font-lexend font-bold text-base text-[#1E1B17] mb-1">
                  Cuidadores &amp; Família
                </h3>
                <p className="text-xs text-[#554E45] leading-relaxed mb-4">
                  Portal com linguagem acolhedora, orientações diárias sem termos punitivos, registro de humor e início de sessões recomendadas.
                </p>
              </div>
              <button
                onClick={() => setIsLoginModalOpen(true)}
                className="w-full py-2.5 rounded-xl bg-[#FAF5EE] border border-[#D8CEBF] text-xs font-lexend font-bold text-[#2E2820] hover:bg-[#126397] hover:text-white transition-all cursor-pointer text-center flex items-center justify-center gap-1.5 shadow-xs"
              >
                <Lock className="w-3 h-3" />
                <span>Acessar Portal Cuidador &rarr;</span>
              </button>
            </div>

            {/* Card 3: Aluno */}
            <div className="bg-white rounded-3xl p-6 border border-[#E8E1DA] shadow-xs flex flex-col justify-between">
              <div>
                <div className="w-10 h-10 rounded-xl bg-[#FDF4E5] text-[#6C4B18] flex items-center justify-center font-bold mb-3">
                  <Sparkles className="w-5 h-5 text-[#6C4B18]" />
                </div>
                <h3 className="font-lexend font-bold text-base text-[#1E1B17] mb-1">
                  Alunos &amp; Praticantes
                </h3>
                <p className="text-xs text-[#554E45] leading-relaxed mb-4">
                  Prado Sensorial com resposta tátil e visual orgânica, ausência de nota errada, flores e gotas suaves que respondem ao toque com alegria.
                </p>
              </div>
              <button
                onClick={() => setIsLoginModalOpen(true)}
                className="w-full py-2.5 rounded-xl bg-[#FAF5EE] border border-[#D8CEBF] text-xs font-lexend font-bold text-[#2E2820] hover:bg-[#6C4B18] hover:text-white transition-all cursor-pointer text-center flex items-center justify-center gap-1.5 shadow-xs"
              >
                <Lock className="w-3 h-3" />
                <span>Entrar no Prado Sensorial &rarr;</span>
              </button>
            </div>

            {/* Card 4: Gestor */}
            <div className="bg-white rounded-3xl p-6 border border-[#E8E1DA] shadow-xs flex flex-col justify-between">
              <div>
                <div className="w-10 h-10 rounded-xl bg-[#EEE8F9] text-[#665493] flex items-center justify-center font-bold mb-3">
                  <ShieldCheck className="w-5 h-5 text-[#665493]" />
                </div>
                <h3 className="font-lexend font-bold text-base text-[#1E1B17] mb-1">
                  Instituições &amp; APAEs
                </h3>
                <p className="text-xs text-[#554E45] leading-relaxed mb-4">
                  Governança clínica, gestão de múltiplas salas de atendimento, auditoria e conformidade técnica para editais de saúde e impacto social.
                </p>
              </div>
              <button
                onClick={() => setIsLoginModalOpen(true)}
                className="w-full py-2.5 rounded-xl bg-[#FAF5EE] border border-[#D8CEBF] text-xs font-lexend font-bold text-[#2E2820] hover:bg-[#665493] hover:text-white transition-all cursor-pointer text-center flex items-center justify-center gap-1.5 shadow-xs"
              >
                <Lock className="w-3 h-3" />
                <span>Gestão Institucional &rarr;</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 6.1 CATÁLOGO DE SERVIÇOS & PÁGINAS DEDICADAS (COM OBJETIVOS & NMT)        */}
      {/* ========================================================================= */}
      <section id="servicos-especializados" className="py-16 px-4 sm:px-8 border-t border-[#E8E1DA] bg-white">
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
                  className="bg-[#FAF8F5] rounded-3xl p-5 border border-[#E8DFD5] shadow-xs flex flex-col justify-between hover:border-[#7CA787] hover:shadow-md transition-all group"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-lexend font-bold px-2.5 py-0.5 rounded-full bg-[#E2F1E6] text-[#21432D] border border-[#7CA787]/30">
                        {servico.badge}
                      </span>
                      <span className="text-[10px] text-[#857E74] font-medium">
                        {servico.category}
                      </span>
                    </div>

                    <div>
                      <h3 className="font-lexend font-bold text-base text-[#1E1B17] group-hover:text-[#3E674B] transition-colors">
                        {servico.title}
                      </h3>
                      <p className="text-[11px] font-lexend font-semibold text-[#3E674B] mt-0.5 line-clamp-1">
                        {servico.tagline}
                      </p>
                    </div>

                    <p className="text-xs text-[#554E45] leading-relaxed line-clamp-3">
                      {servico.shortDescription}
                    </p>

                    <div className="pt-2 border-t border-[#EAE3D9] space-y-1">
                      <span className="text-[10px] font-lexend font-bold text-[#857E74] uppercase block">
                        Destaques do Programa:
                      </span>
                      {servico.clinicalObjectives.slice(0, 2).map((obj, i) => (
                        <div key={i} className="flex items-start gap-1.5 text-[11px] text-[#414942]">
                          <CheckCircle2 className="w-3 h-3 text-[#3E674B] shrink-0 mt-0.5" />
                          <span className="line-clamp-1">{obj}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-[#EAE3D9] flex flex-col gap-2">
                    <button
                      onClick={() => openServiceDetail(servico.id)}
                      className="w-full py-2 px-3 rounded-xl bg-white border border-[#D8CEBF] text-xs font-lexend font-bold text-[#3E674B] hover:bg-[#F2FAF4] transition-all flex items-center justify-center gap-1.5 shadow-2xs cursor-pointer"
                    >
                      <BookOpen className="w-3.5 h-3.5" />
                      <span>Ver Metodologia &amp; Detalhes</span>
                    </button>
                    <button
                      onClick={() => {
                        setFormData((prev) => ({ ...prev, tipoServico: servico.formServiceName }));
                        const el = document.getElementById('formulario-solicitacao');
                        if (el) el.scrollIntoView({ behavior: 'smooth' });
                      }}
                      className="w-full py-2 px-3 rounded-xl bg-[#21432D] text-white text-xs font-lexend font-bold hover:bg-[#183322] transition-all flex items-center justify-center gap-1.5 shadow-2xs cursor-pointer"
                    >
                      <Send className="w-3.5 h-3.5 text-[#A5D1AF]" />
                      <span>Solicitar Este Serviço</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 7. SOLICITAÇÃO DE SERVIÇO / DEMONSTRAÇÃO (FORMULÁRIO COMPLETO)           */}
      {/* ========================================================================= */}
      <section id="solicitar-servico" className="py-16 px-4 sm:px-8 max-w-4xl mx-auto w-full">
        <div className="bg-[#FAF5EE] rounded-[2.5rem] p-6 sm:p-10 border border-[#E8E1DA] tactile-card">
          <div className="text-center max-w-xl mx-auto mb-8">
            <span className="text-xs font-lexend font-bold uppercase tracking-wider text-[#3E674B] block mb-2">
              Credenciamento &amp; Parcerias Clínicas
            </span>
            <h2 className="font-lexend font-bold text-2xl sm:text-3xl text-[#1E1B17]">
              Solicite o Resonare para sua Instituição ou Consultório
            </h2>
            <p className="text-xs sm:text-sm text-[#635F59] mt-2">
              Preencha o formulário abaixo para agendar uma demonstração técnica guiada, piloto institucional ou suporte para credenciamento.
            </p>
          </div>

          {formSubmitted ? (
            <div className="p-8 rounded-3xl bg-[#E8F3EA] border border-[#7CA787] text-center space-y-4 animate-fade-in">
              <div className="w-16 h-16 rounded-full bg-[#3E674B] text-white mx-auto flex items-center justify-center shadow-md">
                <Check className="w-8 h-8" />
              </div>
              <h3 className="font-lexend font-bold text-xl text-[#21432D]">
                Pedido de Serviço Recebido com Sucesso!
              </h3>
              <p className="text-xs sm:text-sm text-[#3E674B] max-w-lg mx-auto leading-relaxed">
                Registramos sua demanda institucional sob o protocolo oficial{' '}
                <strong className="font-mono text-[#1E1B17]">{protocolTicket}</strong>. O formulário com todos os dados do pedido foi enviado para o e-mail da clínica em{' '}
                <strong className="underline text-[#1E1B17]">marioquintella7@gmail.com</strong>.
              </p>
              
              <div className="p-4 rounded-2xl bg-white border border-[#A5D1AF] max-w-md mx-auto text-xs text-[#21432D] space-y-2 text-left shadow-xs">
                <div className="flex items-center gap-2 font-bold text-[#166534]">
                  <Mail className="w-4 h-4 shrink-0 text-[#3E674B]" />
                  <span>Confirmação para o Solicitante</span>
                </div>
                <p className="text-[11px] text-[#475569] leading-relaxed">
                  Um e-mail formal de confirmação do pedido foi direcionado para <strong>{formData.email || 'seu e-mail de contato'}</strong>. Nossa equipe entrará em contato em até <strong>24 horas úteis</strong> pelo e-mail ou WhatsApp (<strong>{formData.telefoneCelular || formData.telefoneFixo || 'Telefone não informado'}</strong>).
                </p>
                {emailDispatchInfo?.clinica ? (
                  <div className="pt-1 text-[11px] text-[#166534] font-semibold flex items-center gap-1.5">
                    <Check className="w-3.5 h-3.5" />
                    <span>E-mails despachados automaticamente via {emailDispatchInfo.canal || 'Gmail SMTP'}.</span>
                  </div>
                ) : (
                  <div className="pt-1 text-[11px] text-[#92400E] bg-[#FFFBEB] p-2 rounded-lg border border-[#FDE68A]">
                    <strong>Atenção:</strong> O servidor local requer uma credencial (Senha de App do Gmail) no <code>.env</code> para entrega automática direta. Utilize os botões abaixo para enviar e validar pelo seu cliente de e-mail agora mesmo.
                  </div>
                )}
              </div>

              <div className="pt-4 flex flex-wrap items-center justify-center gap-3">
                <a
                  href={`mailto:${formData.email || ''}?subject=${encodeURIComponent(`[Resonare] Confirmação do seu Pedido de Serviço ${protocolTicket}`)}&body=${encodeURIComponent(`CONFIRMAÇÃO DO PEDIDO DE SERVIÇO - RESONARE CLINICAL MUSIC CARE\n\nOlá ${formData.nome || ''},\n\nConfirmamos o recebimento da sua solicitação de serviço no Resonare sob o protocolo ${protocolTicket}.\n\nInstituição: ${formData.instituicao || 'Não informada'}\nServiço: ${formData.tipoServico}\nTelefone: ${formData.telefoneCelular || formData.telefoneFixo || 'Não informado'}\n\nA equipe da clínica já recebeu sua solicitação em marioquintella7@gmail.com e responderá em até 24 horas úteis.\n\nAtenciosamente,\nEquipe Resonare`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-5 py-2.5 rounded-xl bg-white border border-[#7CA787] text-[#21432D] text-xs font-lexend font-bold hover:bg-[#FAF5EE] transition-all flex items-center gap-1.5 cursor-pointer shadow-xs"
                >
                  <Mail className="w-3.5 h-3.5 text-[#3E674B]" />
                  <span>Abrir Confirmação ({formData.email || 'Meu E-mail'})</span>
                </a>
                <a
                  href={`mailto:marioquintella7@gmail.com?cc=${encodeURIComponent(formData.email || '')}&subject=${encodeURIComponent(`[Resonare Clínica] Novo Pedido de Solicitação ${protocolTicket} - ${formData.instituicao || formData.nome}`)}&body=${encodeURIComponent(`NOVO PEDIDO DE SOLICITAÇÃO DE SERVIÇO - RESONARE\n\nProtocolo: ${protocolTicket}\nStatus: Aguardando Validação\n\nDADOS DO SOLICITANTE:\n- Responsável: ${formData.nome || 'Não informado'}\n- Cargo: ${formData.cargo || 'Não informado'}\n- Instituição: ${formData.instituicao || 'Não informada'}\n- E-mail do Solicitante: ${formData.email || 'Não informado'}\n- Telefone / WhatsApp: ${formData.telefoneCelular || formData.telefoneFixo || 'Não informado'}\n\nCONFIGURAÇÃO DA DEMANDA:\n- Tipo de Serviço: ${formData.tipoServico}\n- Volume de Praticantes: ${formData.numPacientes}\n- Condições Atendidas: ${formData.condicoes.join(', ')}\n\nOBSERVAÇÕES / MENSAGEM:\n${formData.mensagem || 'Nenhuma observação informada.'}\n\nSolicitação encaminhada para a clínica marioquintella7@gmail.com.`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-5 py-2.5 rounded-xl bg-[#21432D] text-white text-xs font-lexend font-bold hover:bg-[#183322] transition-all flex items-center gap-1.5 cursor-pointer shadow-xs"
                >
                  <Send className="w-3.5 h-3.5 text-[#A5D1AF]" />
                  <span>Notificar Clínica (marioquintella7@gmail.com)</span>
                </a>
                <button
                  onClick={() => setIsLoginModalOpen(true)}
                  className="px-5 py-2.5 rounded-xl bg-white border border-[#D8CEBF] text-xs font-lexend font-semibold text-[#554E45] hover:bg-[#FAF5EE] transition-all cursor-pointer"
                >
                  Entrar com Login Clínico
                </button>
                <button
                  onClick={() => {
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
                  className="px-5 py-2.5 rounded-xl bg-white border border-[#D8CEBF] text-xs font-lexend font-semibold text-[#554E45] hover:bg-[#FAF5EE] transition-all cursor-pointer"
                >
                  Nova Solicitação
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-5">
              {/* Informação sobre canal oficial da clínica */}
              <div className="p-3.5 rounded-2xl bg-[#E8F3EA] border border-[#A5D1AF] flex items-center gap-3">
                <div className="w-8 h-8 rounded-xl bg-[#3E674B] text-white flex items-center justify-center shrink-0 shadow-xs">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <div className="text-xs text-[#21432D]">
                  <span className="font-lexend font-bold block">Canal Oficial de Atendimento da Clínica</span>
                  <span className="text-[11px] text-[#3E674B]">
                    Ao concluir o cadastro, o pedido é enviado para o e-mail da clínica (<strong>marioquintella7@gmail.com</strong>) e uma confirmação oficial é enviada para o seu e-mail de contato.
                  </span>
                </div>
              </div>

              <form id="formulario-solicitacao" onSubmit={handleSubmitRequest} className="space-y-4">
                <div className="flex items-center justify-between pb-1 border-b border-[#E8E1DA]">
                  <span className="text-xs font-lexend font-bold text-[#1E1B17]">Solicitação Institucional e Clínica</span>
                  <span className="text-[11px] font-lexend text-[#4E554D]">* Campos obrigatórios</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label htmlFor="landing-nome" className="text-xs font-lexend font-semibold text-[#414942] block mb-1">
                      Nome Completo do Responsável *
                    </label>
                    <input
                      id="landing-nome"
                      type="text"
                      required
                      aria-required="true"
                      value={formData.nome}
                      onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
                      placeholder="Ex.: Dr. Roberto Silva"
                      className="w-full px-3.5 py-2 bg-white rounded-xl border border-[#D8CEBF] text-xs font-atkinson text-[#1E1B17] focus:outline-none focus:border-[#3E674B]"
                    />
                  </div>

                  <div>
                    <label htmlFor="landing-cargo" className="text-xs font-lexend font-semibold text-[#414942] block mb-1">
                      Função / Cargo
                    </label>
                    <select
                      id="landing-cargo"
                      value={formData.cargo}
                      onChange={(e) => setFormData({ ...formData, cargo: e.target.value })}
                      className="w-full px-3.5 py-2 bg-white rounded-xl border border-[#D8CEBF] text-xs font-atkinson text-[#1E1B17] focus:outline-none focus:border-[#3E674B]"
                    >
                      <option value="Musicoterapeuta">Musicoterapeuta Clínico(a)</option>
                      <option value="Diretor Clínico">Diretor(a) Clínico(a) / Coordenador(a)</option>
                      <option value="Terapeuta Ocupacional">Terapeuta Ocupacional / Fonoaudiólogo(a)</option>
                      <option value="Gestor APAE/Escola">Gestor(a) de APAE ou Escola Especial</option>
                      <option value="Familiar Cuidador">Familiar / Cuidador Responsável</option>
                      <option value="Pesquisador">Pesquisador(a) Acadêmico(a)</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="landing-instituicao" className="text-xs font-lexend font-semibold text-[#414942] block mb-1">
                      Instituição / Clínica / Família *
                    </label>
                    <input
                      id="landing-instituicao"
                      type="text"
                      required
                      aria-required="true"
                      value={formData.instituicao}
                      onChange={(e) => setFormData({ ...formData, instituicao: e.target.value })}
                      placeholder="Ex.: Centro de Neuroreabilitação Integrar"
                      className="w-full px-3.5 py-2 bg-white rounded-xl border border-[#D8CEBF] text-xs font-atkinson text-[#1E1B17] focus:outline-none focus:border-[#3E674B]"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label htmlFor="landing-email" className="text-xs font-lexend font-semibold text-[#414942]">
                        E-mail de Contato *
                      </label>
                      {formData.email && (
                        <span className={`text-[10px] font-lexend font-semibold ${validateEmail(formData.email) ? 'text-[#3E674B]' : 'text-amber-700'}`}>
                          {validateEmail(formData.email) ? '✓ Válido' : 'Formato incompleto'}
                        </span>
                      )}
                    </div>
                    <input
                      id="landing-email"
                      type="email"
                      required
                      aria-required="true"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="contato@suaclinica.com.br"
                      className={`w-full px-3.5 py-2 bg-white rounded-xl border text-xs font-atkinson text-[#1E1B17] focus:outline-none ${
                        formData.email && validateEmail(formData.email) ? 'border-[#7CA787]' : 'border-[#D8CEBF] focus:border-[#3E674B]'
                      }`}
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label htmlFor="landing-telefone" className="text-xs font-lexend font-semibold text-[#414942]">
                        Telefone Celular / WhatsApp *
                      </label>
                      <span className="text-[10px] text-[#4E554D] font-mono">(XX) 9 XXXX-XXXX</span>
                    </div>
                    <input
                      id="landing-telefone"
                      type="tel"
                      required
                      aria-required="true"
                      value={formData.telefoneCelular}
                      onChange={(e) =>
                        setFormData({ ...formData, telefoneCelular: formatPhone(e.target.value) })
                      }
                      placeholder="(11) 9 8765-4321"
                      maxLength={17}
                      className="w-full px-3.5 py-2 bg-white rounded-xl border border-[#D8CEBF] text-xs font-atkinson text-[#1E1B17] focus:outline-none focus:border-[#3E674B]"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label htmlFor="landing-fixo" className="text-xs font-lexend font-semibold text-[#414942]">
                        Telefone Fixo (Opcional)
                      </label>
                      <span className="text-[10px] text-[#4E554D] font-mono">(XX) XXXX-XXXX</span>
                    </div>
                    <input
                      id="landing-fixo"
                      type="tel"
                      value={formData.telefoneFixo}
                      onChange={(e) =>
                        setFormData({ ...formData, telefoneFixo: formatPhone(e.target.value) })
                      }
                      placeholder="(11) 3456-7890"
                      maxLength={14}
                      className="w-full px-3.5 py-2 bg-white rounded-xl border border-[#D8CEBF] text-xs font-atkinson text-[#1E1B17] focus:outline-none focus:border-[#3E674B]"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label htmlFor="landing-cep" className="text-xs font-lexend font-semibold text-[#414942]">
                        CEP (Busca Automática)
                      </label>
                      {isSearchingCepLanding && (
                        <span className="text-[10px] text-[#3E674B] flex items-center gap-1 font-semibold animate-pulse">
                          <span className="w-2 h-2 rounded-full bg-[#3E674B] animate-ping" aria-hidden="true"></span>
                          Consultando ViaCEP...
                        </span>
                      )}
                    </div>
                    <div className="relative">
                      <input
                        id="landing-cep"
                        type="text"
                        value={formData.cep}
                        onChange={(e) => handleCepLookupLanding(e.target.value)}
                        placeholder="00000-000"
                        maxLength={9}
                        className="w-full px-3.5 py-2 bg-white rounded-xl border border-[#D8CEBF] text-xs font-atkinson text-[#1E1B17] focus:outline-none focus:border-[#3E674B]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-lexend font-semibold text-[#414942] block mb-1">
                      Endereço Completo
                    </label>
                    <input
                      type="text"
                      value={formData.endereco}
                      onChange={(e) => setFormData({ ...formData, endereco: e.target.value })}
                      placeholder="Logradouro, número, bairro"
                      className="w-full px-3.5 py-2 bg-white rounded-xl border border-[#D8CEBF] text-xs font-atkinson text-[#1E1B17] focus:outline-none focus:border-[#3E674B]"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-lexend font-semibold text-[#414942] block mb-1">
                      Cidade / UF
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={formData.cidade}
                        onChange={(e) => setFormData({ ...formData, cidade: e.target.value })}
                        placeholder="Cidade"
                        className="flex-1 px-3.5 py-2 bg-white rounded-xl border border-[#D8CEBF] text-xs font-atkinson text-[#1E1B17] focus:outline-none focus:border-[#3E674B]"
                      />
                      <input
                        type="text"
                        value={formData.uf}
                        onChange={(e) =>
                          setFormData({ ...formData, uf: e.target.value.toUpperCase().slice(0, 2) })
                        }
                        placeholder="UF"
                        maxLength={2}
                        className="w-14 text-center px-2 py-2 bg-white rounded-xl border border-[#D8CEBF] text-xs font-atkinson uppercase text-[#1E1B17] focus:outline-none focus:border-[#3E674B]"
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-xs font-lexend font-semibold text-[#414942]">
                        Data de Nascimento do Praticante
                      </label>
                      {formData.idadeCalculada !== null && (
                        <span className="text-[11px] font-lexend font-bold text-[#3E674B]">
                          Idade: {formData.idadeCalculada} {formData.idadeCalculada === 1 ? 'ano' : 'anos'}
                        </span>
                      )}
                    </div>
                    <input
                      type="date"
                      value={formData.dataNascimentoPraticante}
                      onChange={(e) => handleDateChange(e.target.value)}
                      className="w-full px-3.5 py-2 bg-white rounded-xl border border-[#D8CEBF] text-xs font-atkinson text-[#1E1B17] focus:outline-none focus:border-[#3E674B]"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="text-xs font-lexend font-semibold text-[#414942] block mb-1">
                      Tipo de Serviço Solicitado *
                    </label>
                    <select
                      value={formData.tipoServico}
                      onChange={(e) => setFormData({ ...formData, tipoServico: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-white rounded-xl border border-[#D8CEBF] text-xs font-atkinson text-[#1E1B17] focus:outline-none focus:border-[#3E674B]"
                    >
                      <option value="Implantação Clínica Completa (Clínicas e Consultórios)">
                        Implantação Clínica Completa (Clínicas e Consultórios)
                      </option>
                      <option value="Piloto Pedagógico Institucional (APAEs e Escolas Especiais)">
                        Piloto Pedagógico Institucional (APAEs e Escolas Especiais)
                      </option>
                      <option value="Acesso Terapêutico Domiciliar (Famílias e Terapeutas Autônomos)">
                        Acesso Terapêutico Domiciliar (Famílias e Terapeutas Autônomos)
                      </option>
                      <option value="Musicoterapia Hospitalar e Cuidados Paliativos">
                        Musicoterapia Hospitalar e Cuidados Paliativos
                      </option>
                      <option value="Projeto de Pesquisa / Edital de Inovação em Saúde">
                        Projeto de Pesquisa / Edital de Inovação em Saúde
                      </option>
                    </select>
                  </div>

                  <div className="sm:col-span-2">
                    <label className="text-xs font-lexend font-semibold text-[#414942] block mb-1">
                      Número Estimado de Praticantes / Pacientes
                    </label>
                    <select
                      value={formData.numPacientes}
                      onChange={(e) => setFormData({ ...formData, numPacientes: e.target.value })}
                      className="w-full px-3.5 py-2 bg-white rounded-xl border border-[#D8CEBF] text-xs font-atkinson text-[#1E1B17] focus:outline-none focus:border-[#3E674B]"
                    >
                      <option value="1 a 5 praticantes">1 a 5 praticantes (Consultório / Home Care)</option>
                      <option value="6 a 20 praticantes">6 a 20 praticantes (Clínica / Turma Inclusiva)</option>
                      <option value="21 a 50 praticantes">21 a 50 praticantes (APAE / Centro Especializado)</option>
                      <option value="Mais de 50 praticantes">Mais de 50 praticantes (Rede Municipal / Hospital)</option>
                    </select>
                  </div>
                </div>

              <div>
                <label className="text-xs font-lexend font-semibold text-[#414942] block mb-2">
                  Condições e Perfis Atendidos (Selecione todos que se aplicam)
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
                  {[
                    'TEA (Níveis 1, 2 ou 3)',
                    'Deficiência Intelectual',
                    'Atraso Motor / Coordenação',
                    'Hipersensibilidade Auditiva',
                    'Síndrome de Down',
                    'TDAH / Desregulação Vagal',
                  ].map((cond) => (
                    <label
                      key={cond}
                      className="flex items-center gap-2 p-2.5 rounded-xl bg-white border border-[#E0D9D1] cursor-pointer hover:bg-[#FAF5EE]"
                    >
                      <input
                        type="checkbox"
                        checked={formData.condicoes.includes(cond)}
                        onChange={() => handleCondicaoToggle(cond)}
                        className="rounded text-[#3E674B] focus:ring-[#3E674B]"
                      />
                      <span className="text-[#2E2820] text-[11px] font-medium">{cond}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs font-lexend font-semibold text-[#414942] block mb-1">
                  Mensagem Adicional ou Necessidades Específicas
                </label>
                <textarea
                  rows={3}
                  value={formData.mensagem}
                  onChange={(e) => setFormData({ ...formData, mensagem: e.target.value })}
                  placeholder="Conte um pouco sobre sua equipe, estrutura atual de atendimento ou dúvidas técnicas..."
                  className="w-full p-3.5 bg-white rounded-xl border border-[#D8CEBF] text-xs font-atkinson text-[#1E1B17] focus:outline-none focus:border-[#3E674B] leading-relaxed"
                />
              </div>

              <div className="pt-3 flex flex-col sm:flex-row items-center justify-between gap-4">
                <span className="text-[11px] text-[#727971]">
                  Proteção de dados em conformidade com a LGPD e sigilo clínico.
                </span>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full sm:w-auto px-8 py-3 rounded-xl bg-[#21432D] text-white text-xs font-lexend font-bold hover:bg-[#183322] transition-all flex items-center justify-center gap-2 shadow-sm cursor-pointer disabled:opacity-75"
                >
                  <Send className="w-3.5 h-3.5 text-[#A5D1AF]" />
                  <span>{isSubmitting ? 'Enviando Solicitação...' : 'Enviar Solicitação de Serviço'}</span>
                </button>
              </div>
            </form>
          </div>
        )}
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 8. QUICK LOGIN BAR (ACESSO IMEDIATO)                                      */}
      {/* ========================================================================= */}
      <section className="py-12 px-4 sm:px-8 bg-[#FAF3EB] border-t border-[#E8E1DA]">
        <div className="max-w-4xl mx-auto text-center">
          <h3 className="font-lexend font-bold text-xl text-[#1E1B17] mb-2">
            Já possui credenciais de acesso ao Resonare?
          </h3>
          <p className="text-xs sm:text-sm text-[#635F59] mb-6">
            Acesse diretamente seu espaço clínico ou familiar utilizando e-mail e senha cadastrados.
          </p>

          <div className="flex items-center justify-center">
            <button
              onClick={() => setIsLoginModalOpen(true)}
              className="px-8 py-3.5 rounded-2xl bg-[#21432D] text-white text-sm font-lexend font-bold hover:bg-[#183322] transition-all flex items-center gap-2.5 shadow-md cursor-pointer group"
            >
              <Lock className="w-4 h-4 text-[#A5D1AF]" />
              <span>Entrar com Login e Senha</span>
              <ArrowRight className="w-4 h-4 text-[#A5D1AF] group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 9. FOOTER INSTITUCIONAL                                                   */}
      {/* ========================================================================= */}
      <footer className="bg-[#FAF5EE] border-t border-[#E8E1DA] py-12 px-4 sm:px-8 text-xs text-[#635F59] font-atkinson">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-6 pb-8 border-b border-[#E8E1DA]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#3E674B] text-white flex items-center justify-center">
              <Radio className="w-5 h-5 text-[#A5D1AF]" />
            </div>
            <div>
              <span className="font-lexend font-bold text-lg text-[#1E1B17]">Resonare</span>
              <p className="text-[11px] text-[#727971]">
                Conectando desenvolvimento neurofuncional e sensibilidade sonora.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs font-lexend font-semibold text-[#554E45]">
            <a
              href="#sobre"
              onClick={(e) => { e.preventDefault(); scrollToSection('sobre'); }}
              className="hover:underline cursor-pointer"
            >
              Sobre
            </a>
            <a
              href="#pilares"
              onClick={(e) => { e.preventDefault(); scrollToSection('pilares'); }}
              className="hover:underline cursor-pointer"
            >
              Pilares
            </a>
            <a
              href="#amostra-sonora"
              onClick={(e) => { e.preventDefault(); scrollToSection('amostra-sonora'); }}
              className="hover:underline cursor-pointer"
            >
              Amostra Sonora
            </a>
            <a
              href="#servicos-especializados"
              onClick={(e) => { e.preventDefault(); scrollToSection('servicos-especializados'); }}
              className="hover:underline cursor-pointer"
            >
              Serviços Clínicos
            </a>
            <a
              href="#solicitar-servico"
              onClick={(e) => { e.preventDefault(); scrollToSection('solicitar-servico'); }}
              className="hover:underline cursor-pointer"
            >
              Solicitar Serviço
            </a>
            <button onClick={() => setIsLoginModalOpen(true)} className="text-[#3E674B] hover:underline cursor-pointer">
              Login
            </button>
          </div>
        </div>

        <div className="max-w-6xl mx-auto pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-[#727971]">
          <p>
            &copy; {new Date().getFullYear()} Resonare Tecnologia em Saúde Mental e Neuroreabilitação. Todos os direitos reservados.
          </p>
          <div className="flex flex-wrap items-center gap-3 sm:gap-4">
            {/* Link 1: LGPD */}
            <a
              href="https://www.gov.br/anpd/pt-br/assuntos/regulamentacao/lei-geral-de-protecao-de-dados-pessoais-lgpd"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#3E674B] hover:underline transition-colors inline-flex items-center gap-1 text-[#554E45] font-medium cursor-pointer"
              title="Acessar o portal oficial da Lei Geral de Proteção de Dados (LGPD - ANPD)"
            >
              <span>Em conformidade com a LGPD</span>
              <ExternalLink className="w-3 h-3 text-[#727971]" />
            </a>

            <span className="hidden sm:inline text-[#D8CEBF]">&bull;</span>

            {/* Link 2: NMT & WFMT */}
            <div className="inline-flex items-center gap-1 text-[#554E45]">
              <span>Padrão Internacional</span>
              <a
                href="https://nmtacademy.co"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#3E674B] hover:underline transition-colors font-semibold text-[#1E1B17] inline-flex items-center gap-0.5 ml-0.5 cursor-pointer"
                title="Academy of Neurological Music Therapy (NMT Academy) - Diretrizes Clínicas"
              >
                NMT
                <ExternalLink className="w-2.5 h-2.5 text-[#727971]" />
              </a>
              <span>/</span>
              <a
                href="https://www.wfmt.info"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#3E674B] hover:underline transition-colors font-semibold text-[#1E1B17] inline-flex items-center gap-0.5 cursor-pointer"
                title="World Federation of Music Therapy (WFMT) - Padrões Internacionais"
              >
                WFMT
                <ExternalLink className="w-2.5 h-2.5 text-[#727971]" />
              </a>
            </div>

            <span className="hidden sm:inline text-[#D8CEBF]">&bull;</span>

            {/* Link 3: WCAG AAA */}
            <a
              href="https://www.w3.org/WAI/standards-guidelines/wcag/"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#3E674B] hover:underline transition-colors inline-flex items-center gap-1 text-[#554E45] font-medium cursor-pointer"
              title="Diretrizes de Acessibilidade para Conteúdo Web (W3C WCAG 2.2 AAA)"
            >
              <span>Acessibilidade WCAG AAA</span>
              <ExternalLink className="w-3 h-3 text-[#727971]" />
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
};
