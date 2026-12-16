import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext.tsx';
import { useClinical } from '../context/ClinicalContext.tsx';
import { UserRole } from '../types/auth.ts';
import { canRoleAccessView, getDefaultViewForRole } from '../routes.ts';
import {
  Lock,
  Mail,
  Eye,
  EyeOff,
  ArrowRight,
  X,
  Database,
} from 'lucide-react';

interface LoginModalProps {
  isOpen: boolean;
  onClose?: () => void;
  isDismissable?: boolean;
}

export const LoginModal: React.FC<LoginModalProps> = ({
  isOpen,
  onClose,
  isDismissable = true,
}) => {
  const { login, enterDemoMode, isSupabaseActive, isDemoModeAvailable } = useAuth();
  const { activeView, setActiveView } = useClinical();

  const [email, setEmail] = useState<string>('');
  const [senha, setSenha] = useState<string>('');
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const modalRef = useRef<HTMLDivElement>(null);
  const emailInputRef = useRef<HTMLInputElement>(null);
  const passwordInputRef = useRef<HTMLInputElement>(null);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  // Foco inicial executado APENAS uma vez ao abrir o modal (evita roubar foco do campo de senha em re-renders)
  useEffect(() => {
    if (!isOpen) return;

    const timer = setTimeout(() => {
      if (
        modalRef.current &&
        !modalRef.current.contains(document.activeElement)
      ) {
        emailInputRef.current?.focus();
      }
    }, 50);

    return () => clearTimeout(timer);
  }, [isOpen]);

  // Focus trap e fechamento via tecla Escape (WCAG 2.1.2 e 2.4.3)
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isDismissable && onCloseRef.current) {
        e.preventDefault();
        onCloseRef.current();
        return;
      }

      if (e.key === 'Tab' && modalRef.current) {
        const focusableElements = modalRef.current.querySelectorAll<HTMLElement>(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );
        const firstElement = focusableElements[0];
        const lastElement = focusableElements[focusableElements.length - 1];

        if (e.shiftKey) {
          if (document.activeElement === firstElement) {
            e.preventDefault();
            lastElement?.focus();
          }
        } else {
          if (document.activeElement === lastElement) {
            e.preventDefault();
            firstElement?.focus();
          }
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, isDismissable]);

  if (!isOpen) return null;

  const routeByRole = (role?: UserRole) => {
    const resolvedRole = role || null;
    if (activeView !== 'landing' && canRoleAccessView(activeView, resolvedRole)) {
      return;
    }
    setActiveView(getDefaultViewForRole(resolvedRole));
  };

  const handleManualLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setIsLoading(true);
    try {
      const result = await login(email, senha);
      if (!result.success) {
        setErrorMessage(result.message || 'Credenciais inválidas. Verifique os dados digitados ou contate a administração.');
      } else {
        routeByRole(result.role);
        if (onClose) onClose();
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleDevDemoAccess = (role: UserRole) => {
    if (!import.meta.env.DEV) return;
    enterDemoMode(role);
    routeByRole(role);
    if (onClose) onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="login-dialog-title"
      aria-describedby="login-dialog-desc"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fade-in font-atkinson"
    >
      <div
        ref={modalRef}
        className="bg-[#FAF5EE] rounded-3xl p-6 sm:p-8 max-w-md w-full border border-[#D8CEBF] tactile-card shadow-2xl relative max-h-[92vh] overflow-y-auto"
      >
        {/* Botão de Fechar com rótulo acessível e tecla Escape */}
        {isDismissable && onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar janela de login"
            className="absolute top-5 right-5 p-2 rounded-xl bg-[#F2EFEB] text-[#4E554D] hover:text-[#1E1B17] hover:bg-[#EAE6E0] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        )}

        {/* Logo & Marca Sonikra */}
        <div className="flex flex-col items-center text-center mb-6">
          <div className="w-14 h-14 rounded-2xl overflow-hidden bg-white border border-sonikra-border-subtle flex items-center justify-center shadow-sm mb-3">
            <img
              src="/logo.jpeg"
              alt="Logo Sonikra"
              className="w-full h-full object-cover scale-125"
            />
          </div>
          <h2 id="login-dialog-title" className="font-lexend font-bold text-2xl text-[#1E1B17]">
            Sonikra
          </h2>
          <div className="flex flex-wrap items-center justify-center gap-1.5 mt-1">
            <span className="text-xs font-semibold px-3 py-0.5 rounded-full bg-[#E2F1E6] text-[#21432D] border border-[#7CA787]/30">
              Musicoterapia Neurológica &bull; Controle de Acesso
            </span>
            {isSupabaseActive ? (
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#D1E7DD] text-[#0F5132] border border-[#A3CFBB] flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-[#198754] animate-pulse" aria-hidden="true"></span>
                <Database className="w-3 h-3 text-[#198754]" aria-hidden="true" />
                Supabase Ativo
              </span>
            ) : isDemoModeAvailable ? (
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#F8F9FA] text-[#4E554D] border border-[#DEE2E6] flex items-center gap-1">
                <Database className="w-3 h-3 text-[#4E554D]" aria-hidden="true" />
                Modo Demonstração (DEV)
              </span>
            ) : (
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-amber-50 text-amber-900 border border-amber-200 flex items-center gap-1">
                <Database className="w-3 h-3 text-amber-700" aria-hidden="true" />
                Supabase não configurado
              </span>
            )}
          </div>
          <p id="login-dialog-desc" className="text-xs text-[#4E554D] mt-2 max-w-xs">
            Insira seu e-mail e senha para acessar os prontuários e a plataforma clínica.
          </p>
        </div>

        {/* Formulário de Login */}
        <form onSubmit={handleManualLogin} className="space-y-3.5">
          {errorMessage && (
            <div
              role="alert"
              aria-live="assertive"
              className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 font-medium"
            >
              {errorMessage}
            </div>
          )}

          <div>
            <label htmlFor="login-email" className="text-xs font-lexend font-bold text-[#1E1B17] block mb-1">
              E-mail ou Usuário do Autor
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#4E554D] absolute left-3 top-3 pointer-events-none" aria-hidden="true" />
              <input
                id="login-email"
                ref={emailInputRef}
                type="text"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Ex: beatriz.santos@sonikra.med.br"
                className="w-full bg-[#F2EFEB] border border-[#D8CEBF] rounded-xl py-2.5 pl-9 pr-3 text-xs text-[#1E1B17] focus:outline-none focus:border-[#3E674B]"
                required
                aria-required="true"
              />
            </div>
          </div>

          <div>
            <label htmlFor="login-senha" className="text-xs font-lexend font-bold text-[#1E1B17] block mb-1">
              Senha de Acesso
            </label>
            <div
              className="relative"
              onClick={() => passwordInputRef.current?.focus()}
            >
              <Lock className="w-4 h-4 text-[#4E554D] absolute left-3 top-3 pointer-events-none" aria-hidden="true" />
              <input
                id="login-senha"
                ref={passwordInputRef}
                name="password"
                autoComplete="current-password"
                type={showPassword ? 'text' : 'password'}
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
                placeholder="Digite sua senha..."
                className="w-full bg-[#F2EFEB] border border-[#D8CEBF] rounded-xl py-2.5 pl-9 pr-10 text-xs text-[#1E1B17] focus:outline-none focus:border-[#3E674B]"
                required
                aria-required="true"
              />
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setShowPassword(!showPassword);
                }}
                aria-label={showPassword ? 'Ocultar senha' : 'Exibir senha em texto visível'}
                className="absolute right-3 top-2.5 text-[#4E554D] hover:text-[#1E1B17] p-0.5 cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-4 h-4" aria-hidden="true" /> : <Eye className="w-4 h-4" aria-hidden="true" />}
              </button>
            </div>
          </div>

          {/* Botão de Envio com indicador de carregamento */}
          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3.5 rounded-xl bg-[#21432D] text-white font-lexend text-xs font-bold shadow-md hover:bg-[#183322] transition-all flex items-center justify-center gap-2 mt-4 cursor-pointer disabled:opacity-70"
          >
            <span>{isLoading ? 'Autenticando com segurança...' : 'Entrar no Sonikra'}</span>
            <ArrowRight className="w-4 h-4 text-[#A5D1AF]" aria-hidden="true" />
          </button>
        </form>

        {/* Modo demonstração apenas em ambiente de desenvolvimento (eliminado em produção) */}
        {import.meta.env.DEV && isDemoModeAvailable && (
          <div className="mt-5 pt-4 border-t border-[#E8E1DA]">
            <p className="text-[11px] font-lexend font-bold text-[#21432D] mb-2 text-center">
              Acesso Demonstração Local (Somente DEV — sem credenciais)
            </p>
            <div className="grid grid-cols-2 gap-2">
              {(['admin', 'terapeuta', 'tutor', 'aluno'] as UserRole[]).map((role) => (
                <button
                  key={role}
                  type="button"
                  onClick={() => handleDevDemoAccess(role)}
                  className="min-h-[44px] px-3 py-2 rounded-xl bg-[#F2EFEB] border border-[#D8CEBF] text-xs font-lexend font-semibold text-[#1E1B17] hover:bg-[#E2F1E6] hover:border-[#7CA787] transition-colors capitalize cursor-pointer"
                >
                  {role}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Rodapé informativo de conformidade */}
        <div className="mt-5 pt-3 border-t border-[#E8E1DA] text-center">
          <p className="text-[11px] text-[#4E554D]">
            Ambiente clínico protegido &bull; Criptografia de ponta a ponta &bull; LGPD Art. 11
          </p>
        </div>
      </div>
    </div>
  );
};
