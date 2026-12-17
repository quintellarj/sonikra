import React, { useState } from 'react';
import { useAccessibility, FontSizeScale } from '../context/AccessibilityContext.tsx';
import { useClinical } from '../context/ClinicalContext.tsx';
import { useAuth } from '../context/AuthContext.tsx';
import {
  Settings,
  Eye,
  Maximize2,
  Type,
  Volume2,
  ShieldCheck,
  RotateCcw,
  Check,
  X,
  User,
  Sliders,
  CheckCircle2,
  Database,
  Globe,
  Key,
  RefreshCw,
  AlertCircle,
  ExternalLink,
  Moon,
  Sun,
} from 'lucide-react';
import {
  getSupabaseConfig,
  setSupabaseConfig,
  resetSupabaseConfig,
  testSupabaseConnection,
} from '../lib/supabaseClient.ts';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({ isOpen, onClose }) => {
  const {
    theme,
    setTheme,
    highContrast,
    toggleHighContrast,
    relaxedSpacing,
    toggleRelaxedSpacing,
    fontSizeScale,
    setFontSizeScale,
    resetToDefaults,
  } = useAccessibility();

  const {
    audioAlertEnabled,
    setAudioAlertEnabled,
    criticalLatencyThresholdMs,
    prescription,
    setActiveView,
  } = useClinical();

  const { currentUser } = useAuth();

  // Supabase Configuration State
  const [supabaseUrl, setSupabaseUrl] = useState<string>(() => getSupabaseConfig().url);
  const [supabaseAnonKey, setSupabaseAnonKey] = useState<string>(() => getSupabaseConfig().anonKey);
  const [isTestingSupabase, setIsTestingSupabase] = useState<boolean>(false);
  const [testResult, setTestResult] = useState<{ ok: boolean; latencyMs: number; error?: string } | null>(null);
  const [saveSuccess, setSaveSuccess] = useState<boolean>(false);

  const handleTestConnection = async () => {
    setIsTestingSupabase(true);
    setTestResult(null);
    try {
      const res = await testSupabaseConnection(supabaseUrl, supabaseAnonKey);
      setTestResult(res);
    } finally {
      setIsTestingSupabase(false);
    }
  };

  const handleSaveSupabase = () => {
    setSupabaseConfig(supabaseUrl, supabaseAnonKey);
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  const handleResetSupabase = () => {
    resetSupabaseConfig();
    const config = getSupabaseConfig();
    setSupabaseUrl(config.url);
    setSupabaseAnonKey(config.anonKey);
    setTestResult(null);
  };

  // Suporte a fechamento acessível via tecla Escape (WCAG 2.1.1)
  React.useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-dialog-title"
      aria-describedby="settings-dialog-desc"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/60 backdrop-blur-sm animate-fade-in font-atkinson"
    >
      <div
        className="bg-[#FAF5EE] rounded-3xl border border-[#D8CEBF] shadow-2xl max-w-2xl w-full overflow-hidden flex flex-col max-h-[92vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-5 border-b border-[#E8E1DA] flex items-center justify-between bg-[#F4EDE5]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#3E674B]/20 border border-[#7CA787]/40 flex items-center justify-center text-[#3E674B]">
              <Settings className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <h2 id="settings-dialog-title" className="font-lexend font-bold text-lg text-[#1E1B17]">
                Configurações &amp; Acessibilidade
              </h2>
              <p id="settings-dialog-desc" className="text-xs text-[#4E554D]">
                Personalize o contraste visual, espaçamento de interface e salvaguardas da sessão.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-9 h-9 rounded-xl bg-[#EAE4DC] hover:bg-[#DDD6CD] text-[#554E45] flex items-center justify-center transition-all cursor-pointer"
            aria-label="Fechar configurações"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1 text-[#1E1B17]">
          {/* SEÇÃO 1: MODO DE ACESSIBILIDADE VISUAL */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-lexend font-bold uppercase tracking-wider text-[#3E674B] flex items-center gap-2">
                <Eye className="w-4 h-4" />
                Modo de Acessibilidade Visual
              </span>
              <span className="text-[11px] font-semibold text-[#635F59] bg-[#EAE4DC] px-2.5 py-0.5 rounded-full">
                Conformidade WCAG
              </span>
            </div>

            <div className="space-y-3">
              {/* Item 0: Tema Visual (Modo Claro Clínico Acolhedor / Dark Mode) */}
              <div className="p-4 rounded-2xl bg-[#F2EFEB] border border-[#E0D9D1]">
                <div className="flex items-center justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2">
                    {theme === 'light' ? (
                      <Sun className="w-4 h-4 text-[#3E674B]" aria-hidden="true" />
                    ) : (
                      <Moon className="w-4 h-4 text-[#3E674B]" aria-hidden="true" />
                    )}
                    <strong className="font-lexend text-sm text-[#1E1B17]">
                      Tema Visual da Plataforma
                    </strong>
                  </div>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#E2F1E6] text-[#21432D]">
                    {theme === 'light' ? 'Soft Light Mode (Padrão)' : 'Dark Mode'}
                  </span>
                </div>
                <p className="text-xs text-[#554E45] leading-relaxed mb-3">
                  O Modo Claro Clínico Acolhedor (fundo névoa #F7F9FA + Teal Clínico) prioriza conforto sensorial e leitura prolongada sem branco ofuscante. Alterne para o Modo Escuro quando preferir.
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setTheme('light')}
                    aria-pressed={theme === 'light'}
                    className={`py-2.5 px-3 rounded-xl text-xs font-lexend font-semibold border transition-all cursor-pointer flex items-center justify-center gap-2 ${
                      theme === 'light'
                        ? 'bg-[#3E674B] text-white border-[#2F523B] shadow-xs'
                        : 'bg-white text-[#414942] border-[#D8CEBF] hover:bg-[#FAF5EE]'
                    }`}
                  >
                    <Sun className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Claro Clínico (Padrão)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setTheme('dark')}
                    aria-pressed={theme === 'dark'}
                    className={`py-2.5 px-3 rounded-xl text-xs font-lexend font-semibold border transition-all cursor-pointer flex items-center justify-center gap-2 ${
                      theme === 'dark'
                        ? 'bg-[#3E674B] text-white border-[#2F523B] shadow-xs'
                        : 'bg-white text-[#414942] border-[#D8CEBF] hover:bg-[#FAF5EE]'
                    }`}
                  >
                    <Moon className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Escuro (Neuro-Friendly)</span>
                  </button>
                </div>
              </div>

              {/* Item 1: Alto Contraste */}
              <div
                onClick={toggleHighContrast}
                className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-start justify-between gap-4 ${
                  highContrast
                    ? 'bg-[#E8F3EA] border-[#3E674B] shadow-xs'
                    : 'bg-[#F2EFEB] border-[#E0D9D1] hover:bg-[#EAE4DC]'
                }`}
              >
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <strong className="font-lexend text-sm text-[#1E1B17]">
                      Paleta de Alto Contraste (WCAG AAA)
                    </strong>
                    {highContrast && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#3E674B] text-white">
                        Ativado
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-[#554E45] leading-relaxed">
                    Reforça o contraste de bordas, botões e tipografia para máxima legibilidade e menor fadiga ocular, preservando a identidade visual do Sonikra em qualquer tema.
                  </p>
                </div>

                {/* Switch Toggle */}
                <div
                  className={`w-12 h-7 rounded-full transition-colors relative flex items-center p-1 shrink-0 ${
                    highContrast ? 'bg-[#3E674B]' : 'bg-[#D1C9BE]'
                  }`}
                >
                  <div
                    className={`w-5 h-5 rounded-full bg-white shadow-md transform transition-transform ${
                      highContrast ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </div>
              </div>

              {/* Item 2: Espaçamento Relaxado */}
              <div
                onClick={toggleRelaxedSpacing}
                className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-start justify-between gap-4 ${
                  relaxedSpacing
                    ? 'bg-[#E8F3EA] border-[#3E674B] shadow-xs'
                    : 'bg-[#F2EFEB] border-[#E0D9D1] hover:bg-[#EAE4DC]'
                }`}
              >
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <strong className="font-lexend text-sm text-[#1E1B17]">
                      Espaçamento Relaxado (Anti-Sobrecarga Cognitiva)
                    </strong>
                    {relaxedSpacing && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#3E674B] text-white">
                        Ativado
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-[#554E45] leading-relaxed">
                    Amplia a distância e o acolhimento entre botões, tabelas e métricas. Reduz a densidade de elementos na tela e aumenta a área de toque (&ge; 44px) para maior conforto motor.
                  </p>
                </div>

                {/* Switch Toggle */}
                <div
                  className={`w-12 h-7 rounded-full transition-colors relative flex items-center p-1 shrink-0 ${
                    relaxedSpacing ? 'bg-[#3E674B]' : 'bg-[#D1C9BE]'
                  }`}
                >
                  <div
                    className={`w-5 h-5 rounded-full bg-white shadow-md transform transition-transform ${
                      relaxedSpacing ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </div>
              </div>

              {/* Item 3: Escala Tipográfica */}
              <div className="p-4 rounded-2xl bg-[#F2EFEB] border border-[#E0D9D1]">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <Type className="w-4 h-4 text-[#3E674B]" />
                    <strong className="font-lexend text-sm text-[#1E1B17]">
                      Escala Tipográfica do Sistema
                    </strong>
                  </div>
                  <span className="text-xs text-[#727971] font-mono">
                    {fontSizeScale === 'normal' && '100% (Padrão)'}
                    {fontSizeScale === 'large' && '110% (Ampliada)'}
                    {fontSizeScale === 'extra-large' && '122% (Extra Grande)'}
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-2 mt-3">
                  {(['normal', 'large', 'extra-large'] as FontSizeScale[]).map((scale) => (
                    <button
                      key={scale}
                      onClick={() => setFontSizeScale(scale)}
                      className={`py-2 px-3 rounded-xl text-xs font-lexend font-semibold border transition-all cursor-pointer ${
                        fontSizeScale === scale
                          ? 'bg-[#3E674B] text-white border-[#2F523B] shadow-xs'
                          : 'bg-white text-[#414942] border-[#D8CEBF] hover:bg-[#FAF5EE]'
                      }`}
                    >
                      {scale === 'normal' && 'Normal (100%)'}
                      {scale === 'large' && 'Média (110%)'}
                      {scale === 'extra-large' && 'Grande (122%)'}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* SEÇÃO 2: PREFERÊNCIAS DE SALVAGUARDA ACÚSTICA */}
          <div className="pt-4 border-t border-[#E8E1DA]">
            <span className="text-xs font-lexend font-bold uppercase tracking-wider text-[#3E674B] flex items-center gap-2 mb-3">
              <Volume2 className="w-4 h-4" />
              Salvaguardas &amp; Feedback Acústico
            </span>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* Alerta Sonoro Suave para Limite de Latência */}
              <div
                onClick={() => setAudioAlertEnabled(!audioAlertEnabled)}
                className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex items-center justify-between ${
                  audioAlertEnabled
                    ? 'bg-[#E8F3EA] border-[#7CA787]'
                    : 'bg-[#F2EFEB] border-[#E0D9D1]'
                }`}
              >
                <div>
                  <strong className="font-lexend text-xs text-[#1E1B17] block">
                    Sino Suave de Alerta do Terapeuta
                  </strong>
                  <span className="text-[11px] text-[#635F59]">
                    Toca som sutil ao ultrapassar limite de latência ({criticalLatencyThresholdMs}ms)
                  </span>
                </div>
                <div
                  className={`w-10 h-6 rounded-full transition-colors relative flex items-center p-0.5 shrink-0 ${
                    audioAlertEnabled ? 'bg-[#3E674B]' : 'bg-[#D1C9BE]'
                  }`}
                >
                  <div
                    className={`w-4 h-4 rounded-full bg-white shadow-md transform transition-transform ${
                      audioAlertEnabled ? 'translate-x-4' : 'translate-x-0'
                    }`}
                  />
                </div>
              </div>

              {/* Limiter Digital de Referência 65 dBA */}
              <div className="p-3.5 rounded-2xl bg-[#E8F3EA] border border-[#7CA787] flex items-start justify-between gap-3">
                <div>
                  <strong className="font-lexend text-xs text-[#21432D] flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-[#3E674B]" />
                    Limiter Digital de Referência (&le;65 dBA)
                  </strong>
                  <span className="text-[11px] text-[#414942] block mt-0.5 leading-relaxed">
                    Atenuação digital contra picos abruptos. O volume real em dBA depende do aparelho, do volume do sistema operacional e do fone de ouvido utilizado — o software não substitui calibração física de SPL.
                  </span>
                </div>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#3E674B] text-white shrink-0">
                  Ativo
                </span>
              </div>
            </div>
          </div>

          {/* SEÇÃO 3: BANCO DE DADOS SUPABASE (POSTGRESQL 15+) */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-lexend font-bold text-sm text-[#1E1B17] flex items-center gap-2">
                <Database className="w-4 h-4 text-[#3E674B]" />
                Conexão com Banco de Dados Supabase
              </h3>

              {testResult?.ok ? (
                <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-[#D1E7DD] text-[#0F5132] border border-[#A3CFBB] flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#198754] animate-pulse"></span>
                  Conectado ({testResult.latencyMs} ms)
                </span>
              ) : getSupabaseConfig().isConfigured ? (
                <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-[#E2F1E6] text-[#21432D] border border-[#7CA787]/40 flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3 text-[#3E674B]" />
                  Configurado no App
                </span>
              ) : (
                <span className="text-[10px] font-semibold px-2.5 py-1 rounded-full bg-[#F2EFEB] text-[#727971] border border-[#D8CEBF]">
                  {import.meta.env.DEV ? 'Modo Demonstração Local (DEV)' : 'Supabase não configurado'}
                </span>
              )}
            </div>

            <div className="bg-[#FAF5EE] rounded-2xl p-4 border border-[#E8E1DA] space-y-4">
              <p className="text-xs text-[#635F59] leading-relaxed">
                Conecte a instância do <strong>Supabase (PostgreSQL 15+)</strong> para sincronizar prontuários, laudos de IA, telemetria motora e registros de cuidadores em tempo real.
              </p>

              {/* URL do Projeto */}
              <div>
                <label className="text-xs font-lexend font-semibold text-[#414942] block mb-1">
                  URL do Projeto Supabase (Project URL)
                </label>
                <div className="relative">
                  <Globe className="w-4 h-4 text-[#727971] absolute left-3 top-3 pointer-events-none" />
                  <input
                    type="url"
                    value={supabaseUrl}
                    readOnly={!import.meta.env.DEV}
                    onChange={(e) => {
                      if (import.meta.env.DEV) setSupabaseUrl(e.target.value);
                    }}
                    placeholder="https://seu-projeto.supabase.co"
                    className={`w-full bg-white border border-[#D8CEBF] rounded-xl py-2 pl-9 pr-3 text-xs text-[#1E1B17] font-mono focus:outline-none focus:border-[#3E674B] ${
                      !import.meta.env.DEV ? 'opacity-75 cursor-not-allowed' : ''
                    }`}
                  />
                </div>
              </div>

              {/* Anon Public Key */}
              <div>
                <label className="text-xs font-lexend font-semibold text-[#414942] block mb-1">
                  Chave Pública Anônima (anon public key)
                </label>
                <div className="relative">
                  <Key className="w-4 h-4 text-[#727971] absolute left-3 top-3 pointer-events-none" />
                  <input
                    type="password"
                    value={supabaseAnonKey}
                    readOnly={!import.meta.env.DEV}
                    onChange={(e) => {
                      if (import.meta.env.DEV) setSupabaseAnonKey(e.target.value);
                    }}
                    placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
                    className={`w-full bg-white border border-[#D8CEBF] rounded-xl py-2 pl-9 pr-3 text-xs text-[#1E1B17] font-mono focus:outline-none focus:border-[#3E674B] ${
                      !import.meta.env.DEV ? 'opacity-75 cursor-not-allowed' : ''
                    }`}
                  />
                </div>
              </div>

              {/* Test Connection Results Notice */}
              {testResult && (
                <div
                  className={`p-3 rounded-xl text-xs flex items-start gap-2.5 border ${
                    testResult.ok
                      ? 'bg-[#E8F3EA] text-[#21432D] border-[#7CA787]'
                      : 'bg-rose-50 text-rose-800 border-rose-200'
                  }`}
                >
                  {testResult.ok ? (
                    <CheckCircle2 className="w-4 h-4 text-[#3E674B] shrink-0 mt-0.5" />
                  ) : (
                    <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                  )}
                  <div>
                    <strong className="block font-semibold">
                      {testResult.ok ? 'Conexão Estabelecida com Sucesso!' : 'Falha na Conexão com Supabase'}
                    </strong>
                    <span className="text-[11px] block mt-0.5">
                      {testResult.ok
                        ? `Latência do PostgREST: ${testResult.latencyMs}ms. Tabelas e endpoints REST acessíveis.`
                        : testResult.error}
                    </span>
                  </div>
                </div>
              )}

              {saveSuccess && (
                <div className="p-2.5 rounded-xl bg-[#E8F3EA] text-[#21432D] text-xs font-semibold flex items-center gap-2 border border-[#7CA787]">
                  <Check className="w-3.5 h-3.5 text-[#3E674B]" />
                  <span>Configurações do Supabase salvas e ativadas!</span>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#E8E1DA]">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={isTestingSupabase}
                    onClick={handleTestConnection}
                    className="px-3.5 py-2 rounded-xl bg-white border border-[#D8CEBF] text-xs font-lexend font-semibold text-[#3E674B] hover:bg-[#FAF5EE] transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-60 shadow-xs"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${isTestingSupabase ? 'animate-spin' : ''}`} />
                    <span>{isTestingSupabase ? 'Testando...' : 'Testar Conexão'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleResetSupabase}
                    className="px-3 py-2 rounded-xl text-xs font-lexend text-[#727971] hover:text-[#1E1B17] hover:bg-[#EAE4DC] transition-all cursor-pointer"
                  >
                    Limpar
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleSaveSupabase}
                  className="px-4 py-2 rounded-xl bg-[#21432D] text-white text-xs font-lexend font-bold hover:bg-[#183322] transition-all flex items-center gap-1.5 cursor-pointer shadow-xs"
                >
                  <Check className="w-3.5 h-3.5 text-[#A5D1AF]" />
                  <span>Salvar Credenciais</span>
                </button>
              </div>

              {/* DDL Scripts Helper Box */}
              <div className="p-3 rounded-xl bg-[#F4EDE5] border border-[#D8CEBF] text-[11px] text-[#554E45] space-y-1.5">
                <span className="font-lexend font-bold text-[#1E1B17] flex items-center gap-1">
                  <Database className="w-3 h-3 text-[#3E674B]" />
                  Scripts SQL Prontos no Projeto:
                </span>
                <ul className="list-disc pl-4 space-y-0.5 font-mono text-[10px] text-[#414942]">
                  <li><strong className="text-[#21432D]">01_schema.sql:</strong> Criação de tabelas, tipos e regras RLS</li>
                  <li><strong className="text-[#21432D]">02_seed.sql:</strong> 14 sessões de telemetria e biblioteca musical</li>
                  <li><strong className="text-[#21432D]">03_functions_views.sql:</strong> Métricas e views clínicas de coorte</li>
                </ul>
              </div>
            </div>
          </div>

          {/* SEÇÃO 3: ACESSO AO PERFIL DO TERAPEUTA */}
          {currentUser && (currentUser.role === 'terapeuta' || currentUser.role === 'admin') && (
            <div className="pt-4 border-t border-[#E8E1DA]">
              <div className="p-4 rounded-2xl bg-[#F4EDE5] border border-[#D8CEBF] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-[#3E674B] text-white flex items-center justify-center font-lexend font-bold text-sm">
                    {currentUser.avatar}
                  </div>
                  <div>
                    <h3 className="font-lexend font-bold text-sm text-[#1E1B17]">
                      {currentUser.nome}
                    </h3>
                    <p className="text-xs text-[#635F59]">
                      {currentUser.cargo} &bull; {currentUser.registroProfissional || 'CRMT 0482/SP'}
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => {
                    onClose();
                    setActiveView('therapist_profile');
                  }}
                  className="px-4 py-2 rounded-xl bg-[#21432D] text-white text-xs font-lexend font-semibold hover:bg-[#183322] transition-all flex items-center gap-2 cursor-pointer shadow-xs"
                >
                  <User className="w-3.5 h-3.5 text-[#A5D1AF]" />
                  <span>Gerenciar Perfil do Terapeuta</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="px-6 py-4 border-t border-[#E8E1DA] bg-[#F4EDE5] flex items-center justify-between gap-3">
          <button
            onClick={resetToDefaults}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-lexend font-semibold text-[#635F59] hover:text-[#1E1B17] hover:bg-[#EAE4DC] transition-all cursor-pointer"
            title="Redefinir configurações para os valores originais"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Restaurar Padrões</span>
          </button>

          <button
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl bg-[#3E674B] text-white text-xs font-lexend font-bold hover:bg-[#34573F] transition-all flex items-center gap-2 shadow-xs cursor-pointer"
          >
            <Check className="w-4 h-4" />
            <span>Concluir</span>
          </button>
        </div>
      </div>
    </div>
  );
};
