import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { UserAccount, UserRole, TherapistProfileData } from '../types/auth.ts';
import { supabase } from '../lib/supabaseClient.ts';
import { clearOfflineTelemetryQueue } from '../lib/offlineTelemetryDb.ts';

interface AuthContextType {
  currentUser: UserAccount | null;
  isAuthenticated: boolean;
  isSupabaseActive: boolean;
  isDemoModeAvailable: boolean;
  login: (email: string, senha: string) => Promise<{ success: boolean; role?: UserRole; message?: string }>;
  enterDemoMode: (role: UserRole) => void;
  logout: () => void;
  isLoginModalOpen: boolean;
  setIsLoginModalOpen: (open: boolean) => void;
  updateCurrentUser: (updates: Partial<UserAccount>) => void;
  updateTherapistProfile: (profileUpdates: Partial<TherapistProfileData>) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const STORAGE_KEY = 'sonikra_current_user_v1';

/**
 * Cria um perfil efêmero de demonstração (somente em desenvolvimento local, sem senhas).
 * Eliminado do bundle de produção pelo tree-shaking via `import.meta.env.DEV`.
 */
function buildDevDemoProfile(role: UserRole): UserAccount | null {
  if (!import.meta.env.DEV) {
    return null;
  }

  switch (role) {
    case 'admin':
      return {
        id: 'demo-admin',
        nome: 'Dra. Helena Valente (Demo)',
        email: 'demo-admin@localhost',
        role: 'admin',
        cargo: 'Administradora Clínica & Diretora NMT',
        avatar: 'HV',
        registroProfissional: 'CRM/CREFITO Gestão 0492/SP',
        permissoes: ['todos_os_modulos', 'gestao_coortes', 'auditoria_lgpd', 'prescricao_nmt', 'modulacao_tempo_real'],
        isDemoSession: true,
      };
    case 'terapeuta':
      return {
        id: 'demo-terapeuta',
        nome: 'Dra. Beatriz Santos (Demo)',
        email: 'demo-terapeuta@localhost',
        role: 'terapeuta',
        cargo: 'Musicoterapeuta Neurológica Sênior',
        avatar: 'BS',
        registroProfissional: 'CRMT 0482/SP · Crefito 3/10892',
        permissoes: ['painel_clinico', 'prescricao_nmt', 'modulacao_tempo_real', 'laudos_ia', 'prado_sensorial'],
        isDemoSession: true,
      };
    case 'tutor':
      return {
        id: 'demo-tutor',
        nome: 'Marina Mendonça (Demo)',
        email: 'demo-tutor@localhost',
        role: 'tutor',
        cargo: 'Mãe / Cuidadora Responsável',
        avatar: 'MM',
        pacienteVinculado: 'Lucas Mendonça (Filho)',
        permissoes: ['portal_cuidador', 'iniciar_sessao_filho', 'registro_sessao', 'prado_sensorial'],
        isDemoSession: true,
      };
    case 'aluno':
      return {
        id: 'demo-aluno',
        nome: 'Lucas Mendonça (Demo)',
        email: 'demo-aluno@localhost',
        role: 'aluno',
        cargo: 'Aluno / Paciente em Reabilitação',
        avatar: 'LM',
        pacienteVinculado: 'TEA Nível 2 • Prontuário #NH-48291',
        permissoes: ['prado_sensorial'],
        isDemoSession: true,
      };
    default:
      return null;
  }
}

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const isSupabaseActive = supabase.isConfigured();
  const isDemoModeAvailable = Boolean(import.meta.env.DEV) && !isSupabaseActive;

  const [currentUser, setCurrentUser] = useState<UserAccount | null>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as UserAccount & { senha?: string };
        // Em produção, só restaura se houver sessão JWT real do Supabase e nunca sessão demo
        if (!import.meta.env.DEV) {
          if (parsed.isDemoSession || !supabase.auth.getAccessToken()) {
            localStorage.removeItem(STORAGE_KEY);
            return null;
          }
        }
        const { senha: _removed, ...cleanUser } = parsed;
        return cleanUser;
      }
    } catch {
      // Fallback seguro
    }
    return null;
  });

  const [isLoginModalOpen, setIsLoginModalOpen] = useState<boolean>(false);

  // H-02: Revalidação autoritativa do JWT e papel no Supabase ao montar (impede adulteração de role no localStorage)
  useEffect(() => {
    if (!isSupabaseActive || !currentUser || currentUser.isDemoSession) return;
    let cancelled = false;

    const revalidateSession = async () => {
      const verified = await supabase.auth.verifyCurrentUser();
      if (cancelled) return;

      if (!verified?.id) {
        setCurrentUser(null);
        return;
      }

      const { data: perfil } = await supabase
        .from('usuarios')
        .select('id, email, nome, role, cargo, avatar, registro_profissional, ativo')
        .eq('auth_user_id', verified.id)
        .single();

      if (cancelled) return;

      if (!perfil || perfil.ativo === false) {
        await supabase.auth.signOut().catch(() => {});
        setCurrentUser(null);
        return;
      }

      setCurrentUser((prev) =>
        prev
          ? {
              ...prev,
              id: perfil.id,
              email: perfil.email,
              nome: perfil.nome,
              role: perfil.role as UserRole,
              cargo: perfil.cargo || prev.cargo,
              avatar: perfil.avatar || prev.avatar,
              registroProfissional: perfil.registro_profissional,
            }
          : null
      );
    };

    void revalidateSession();
    return () => {
      cancelled = true;
    };
  }, [isSupabaseActive]);

  useEffect(() => {
    if (currentUser) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(currentUser));
      } catch {
        // Ignore storage issues
      }
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
  }, [currentUser]);

  const login = async (
    email: string,
    senha: string
  ): Promise<{ success: boolean; role?: UserRole; message?: string }> => {
    const cleanEmail = email.trim().toLowerCase();
    const cleanPass = senha.trim();

    if (!cleanEmail || !cleanPass) {
      return { success: false, message: 'Informe e-mail e senha para entrar.' };
    }

    if (!supabase.isConfigured()) {
      return {
        success: false,
        message: import.meta.env.DEV
          ? 'Supabase não configurado no ambiente local. Configure VITE_SUPABASE_URL/VITE_SUPABASE_ANON_KEY ou utilize o modo demonstração de desenvolvimento abaixo.'
          : 'Serviço de autenticação não configurado. Contate o administrador da clínica.',
      };
    }

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: cleanEmail,
        password: cleanPass,
      });

      if (error || !data?.user) {
        return {
          success: false,
          message: error?.message || 'Credenciais inválidas. Verifique seu e-mail e senha.',
        };
      }

      // Buscar perfil clínico sincronizado na tabela 'usuarios' do Supabase
      let usuarioPerfil: any = null;
      const byAuthId = await supabase
        .from('usuarios')
        .select('*')
        .eq('auth_user_id', data.user.id)
        .single();

      if (byAuthId.data) {
        usuarioPerfil = byAuthId.data;
      } else {
        const byEmail = await supabase
          .from('usuarios')
          .select('*')
          .eq('email', cleanEmail)
          .single();
        usuarioPerfil = byEmail.data;
      }

      if (!usuarioPerfil || usuarioPerfil.ativo === false) {
        await supabase.auth.signOut().catch(() => {});
        return {
          success: false,
          message: 'Usuário autenticado sem perfil clínico ativo cadastrado. Contate o responsável técnico.',
        };
      }

      const role = usuarioPerfil.role as UserRole;
      const userAccount: UserAccount = {
        id: usuarioPerfil.id,
        email: usuarioPerfil.email,
        nome: usuarioPerfil.nome,
        role,
        cargo: usuarioPerfil.cargo || 'Terapeuta Clínico',
        avatar: usuarioPerfil.avatar || 'BS',
        registroProfissional: usuarioPerfil.registro_profissional,
        permissoes: usuarioPerfil.permissoes || ['todos_os_modulos'],
      };

      setCurrentUser(userAccount);
      setIsLoginModalOpen(false);
      return { success: true, role };
    } catch (err) {
      console.error('Erro ao autenticar com Supabase:', err);
      return {
        success: false,
        message: 'Falha de comunicação com o servidor de autenticação. Tente novamente.',
      };
    }
  };

  const enterDemoMode = (role: UserRole) => {
    if (!import.meta.env.DEV) {
      return;
    }
    const demoAccount = buildDevDemoProfile(role);
    if (demoAccount) {
      setCurrentUser(demoAccount);
      setIsLoginModalOpen(false);
    }
  };

  const logout = () => {
    supabase.auth.signOut().catch(() => {});
    clearOfflineTelemetryQueue().catch(() => {});
    if (typeof window !== 'undefined') {
      localStorage.removeItem('sonikra_cadastros_pacientes');
      localStorage.removeItem('sonikra_cadastros_tutores');
      localStorage.removeItem('sonikra_cadastros_instituicoes');
    }
    setCurrentUser(null);
    setIsLoginModalOpen(false);
  };

  const updateCurrentUser = (updates: Partial<UserAccount>) => {
    setCurrentUser((prev) => {
      if (!prev) return null;
      return { ...prev, ...updates };
    });
  };

  const updateTherapistProfile = (profileUpdates: Partial<TherapistProfileData>) => {
    setCurrentUser((prev) => {
      if (!prev) return null;
      const currentProfile = prev.therapistProfile || {
        registroProfissional: prev.registroProfissional || 'CRMT 0482/SP',
        especialidades: ['Musicoterapia Neurológica (NMT)', 'TEA Nível 2'],
        titulacao: 'Musicoterapeuta Neurológica',
        telefone: '(11) 3456-7890',
        clinica: 'Centro Clínico Sonikra',
        biografia: '',
        anosExperiencia: 10,
        certificacoes: ['NMT Fellow'],
        linhaAbordagem: 'Neuroafirmação e regulação vagal',
      };

      const updatedProfile: TherapistProfileData = {
        ...currentProfile,
        ...profileUpdates,
      };

      return {
        ...prev,
        cargo: profileUpdates.titulacao || prev.cargo,
        registroProfissional: profileUpdates.registroProfissional || prev.registroProfissional,
        therapistProfile: updatedProfile,
      };
    });
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        isAuthenticated: !!currentUser,
        isSupabaseActive,
        isDemoModeAvailable,
        login,
        enterDemoMode,
        logout,
        isLoginModalOpen,
        setIsLoginModalOpen,
        updateCurrentUser,
        updateTherapistProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth deve ser usado dentro de AuthProvider');
  }
  return context;
};
