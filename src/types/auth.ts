export type UserRole = 'admin' | 'terapeuta' | 'tutor' | 'aluno';

export interface TherapistProfileData {
  registroProfissional: string;
  especialidades: string[];
  titulacao: string;
  telefone: string;
  clinica: string;
  biografia: string;
  anosExperiencia: number;
  certificacoes: string[];
  linhaAbordagem: string;
}

export interface UserAccount {
  id: string;
  nome: string;
  email: string;
  role: UserRole;
  cargo: string;
  avatar: string;
  registroProfissional?: string;
  pacienteVinculado?: string;
  permissoes: string[];
  therapistProfile?: TherapistProfileData;
  isDemoSession?: boolean;
}

