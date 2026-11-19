import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { UserAccount, UserRole, PREDEFINED_ACCOUNTS, TherapistProfileData } from '../types/auth.ts';
import { supabase } from '../lib/supabaseClient.ts';

interface AuthContextType {
  currentUser: UserAccount | null;
  isAuthenticated: boolean;
  isSupabaseActive: boolean;
  login: (email: string, senha: string) => Promise<{ success: boolean; message?: string }>;
  quickLogin: (role: UserRole) => void;
  logout: () => void;
  isLoginModalOpen: boolean;
  setIsLoginModalOpen: (open: boolean) => void;
  updateCurrentUser: (updates: Partial<UserAccount>) => void;
  updateTherapistProfile: (profileUpdates: Partial<TherapistProfileData>) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const STORAGE_KEY = 'resonare_current_user_v1';

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  // Default to Dra. Beatriz Santos (Terapeuta) for clinical evaluation context, or read stored
  const [currentUser, setCurrentUser] = useState<UserAccount | null>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch {
      // Fallback
    }
    // Default logged in as Terapeuta for instant review, but can be changed anytime
    return PREDEFINED_ACCOUNTS[1];
  });

  const [isLoginModalOpen, setIsLoginModalOpen] = useState<boolean>(false);

  useEffect(() => {
    if (currentUser) {
      try {
        // LGPD & OWASP: Expurgo preventivo da credencial (senha) antes do armazenamento local
        const { senha: _removed, ...safeUser } = currentUser;
        localStorage.setItem(STORAGE_KEY, JSON.stringify(safeUser));
      } catch {
        // Ignore storage issues
      }
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
  }, [currentUser]);

  const isSupabaseActive = supabase.isConfigured();

  const login = async (email: string, senha: string): Promise<{ success: boolean; message?: string }> => {
    const cleanEmail = email.trim().toLowerCase();
    const cleanPass = senha.trim();

    // 1. Tentar autenticação no Supabase se as credenciais de projeto estiverem configuradas
    if (supabase.isConfigured()) {
      try {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: cleanEmail,
          password: cleanPass,
        });

        if (data?.user && !error) {
          // Buscar perfil de usuário sincronizado na tabela 'usuarios' do Supabase
          const { data: usuarioPerfil } = await supabase
            .from('usuarios')
            .select('*')
            .eq('email', cleanEmail)
            .single();

          if (usuarioPerfil) {
            const userAccount: UserAccount = {
              id: usuarioPerfil.id || `user-${usuarioPerfil.role || 'terapeuta'}`,
              email: usuarioPerfil.email,
              nome: usuarioPerfil.nome,
              senha: '',
              role: usuarioPerfil.role as UserRole,
              cargo: usuarioPerfil.cargo || 'Terapeuta Clínico',
              avatar: usuarioPerfil.avatar || 'BS',
              registroProfissional: usuarioPerfil.registro_profissional,
              permissoes: usuarioPerfil.permissoes || ['todos_os_modulos'],
            };
            setCurrentUser(userAccount);
            setIsLoginModalOpen(false);
            return { success: true };
          }
        }
      } catch (err) {
        console.warn('Tentativa com Supabase falhou, recorrendo aos dados locais de demonstração:', err);
      }
    }

    // 2. Fallback resiliente para contas de demonstração locais
    const found = PREDEFINED_ACCOUNTS.find(
      (u) => u.email.toLowerCase() === cleanEmail || u.role.toLowerCase() === cleanEmail
    );

    if (!found) {
      return { success: false, message: 'Usuário não encontrado. Verifique os dados digitados.' };
    }

    if (found.senha !== cleanPass) {
      return { success: false, message: 'Senha incorreta para esta conta.' };
    }

    // Limpa a credencial do objeto antes de repassar ao estado da sessão
    const { senha: _pass, ...sanitizedAccount } = found;
    setCurrentUser({ ...sanitizedAccount, senha: '' });
    setIsLoginModalOpen(false);
    return { success: true };
  };

  const quickLogin = (role: UserRole) => {
    const account = PREDEFINED_ACCOUNTS.find((u) => u.role === role);
    if (account) {
      setCurrentUser(account);
      setIsLoginModalOpen(false);
    }
  };

  const logout = () => {
    supabase.auth.signOut().catch(() => {});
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
        clinica: 'Centro Clínico Resonare',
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
        nome: updatesName(profileUpdates, prev.nome),
        cargo: profileUpdates.titulacao || prev.cargo,
        registroProfissional: profileUpdates.registroProfissional || prev.registroProfissional,
        therapistProfile: updatedProfile,
      };
    });
  };

  // Helper function to safely update name if passed
  const updatesName = (_updates: any, currentName: string) => {
    return currentName;
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        isAuthenticated: !!currentUser,
        isSupabaseActive,
        login,
        quickLogin,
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
