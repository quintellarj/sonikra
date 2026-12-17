import { Request, Response } from 'express';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { getClientIp } from './security.ts';
import { logger } from './logger.ts';

export interface ClinicalUserContext {
  authUserId: string;
  usuarioId: string;
  email: string;
  role: 'admin' | 'terapeuta';
  accessToken: string;
}

export interface ClinicalAuthenticatedRequest extends Request {
  clinicalUser?: ClinicalUserContext;
}

export function getServerSupabaseConfig() {
  const url = (
    process.env.SUPABASE_URL ||
    process.env.VITE_SUPABASE_URL ||
    process.env.NEXT_PUBLIC_SUPABASE_URL ||
    ''
  )
    .trim()
    .replace(/\/+$/, '');
  const serviceRoleKey = (
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.SUPABASE_SECRET_KEY ||
    ''
  ).trim();
  const anonKey = (
    process.env.SUPABASE_ANON_KEY ||
    process.env.VITE_SUPABASE_ANON_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    process.env.SUPABASE_PUBLISHABLE_KEY ||
    ''
  ).trim();

  const hasValidUrl = Boolean(url) && !url.includes('seu-projeto');
  const hasValidServiceKey = Boolean(serviceRoleKey) && !serviceRoleKey.includes('sua-chave');
  const hasValidAnonKey = Boolean(anonKey) && !anonKey.includes('sua-chave');

  return {
    url: hasValidUrl ? url : '',
    serviceRoleKey: hasValidServiceKey ? serviceRoleKey : '',
    anonKey: hasValidAnonKey ? anonKey : '',
    isConfigured: hasValidUrl && (hasValidServiceKey || hasValidAnonKey),
  };
}

let cachedAdminClient: SupabaseClient | null = null;

export function getSupabaseAdminClient(): SupabaseClient | null {
  const cfg = getServerSupabaseConfig();
  if (!cfg.url || !cfg.serviceRoleKey) return null;
  if (!cachedAdminClient) {
    cachedAdminClient = createClient(cfg.url, cfg.serviceRoleKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  }
  return cachedAdminClient;
}

export function createSupabaseClientForToken(token: string): SupabaseClient | null {
  const cfg = getServerSupabaseConfig();
  const key = cfg.serviceRoleKey || cfg.anonKey;
  if (!cfg.url || !key) return null;
  return createClient(cfg.url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: {
      headers: cfg.serviceRoleKey ? {} : { Authorization: `Bearer ${token}` },
    },
  });
}

/**
 * Cria cliente Supabase autenticado estritamente com a chave pública (anon) e o JWT do usuário,
 * garantindo aplicação integral das políticas RLS do PostgreSQL (nunca usa service_role).
 */
export function createUserRlsSupabaseClient(token: string): SupabaseClient | null {
  const cfg = getServerSupabaseConfig();
  if (!cfg.url || !cfg.anonKey || !token) return null;
  return createClient(cfg.url, cfg.anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: {
      headers: { Authorization: `Bearer ${token}` },
    },
  });
}

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export interface PatientAccessCheckResult {
  allowed: boolean;
  resolvedPatientUuid: string | null;
  reason?: string;
}

/**
 * Verifica vínculo LGPD (Art. 11) do profissional autenticado com o paciente informado,
 * consultando pacientes_alunos sob o próprio JWT do usuário (RLS enforced).
 */
export async function verifyClinicalPatientAccess(
  req: ClinicalAuthenticatedRequest,
  patientIdentifier: string
): Promise<PatientAccessCheckResult> {
  const user = req.clinicalUser;
  const cleanId = (patientIdentifier || '').trim();

  if (!user || !cleanId || cleanId.length > 80) {
    return { allowed: false, resolvedPatientUuid: null, reason: 'PATIENT_ID_INVALID' };
  }

  const rlsClient = createUserRlsSupabaseClient(user.accessToken);
  if (!rlsClient) {
    if (user.role === 'admin') {
      return { allowed: true, resolvedPatientUuid: UUID_REGEX.test(cleanId) ? cleanId : null };
    }
    return { allowed: false, resolvedPatientUuid: null, reason: 'RLS_CLIENT_UNAVAILABLE' };
  }

  try {
    const column = UUID_REGEX.test(cleanId) ? 'id' : 'prontuario';
    const { data, error } = await rlsClient
      .from('pacientes_alunos')
      .select('id')
      .eq(column, cleanId)
      .maybeSingle();

    if (!error && data?.id) {
      return { allowed: true, resolvedPatientUuid: data.id };
    }

    if (user.role === 'admin') {
      return { allowed: true, resolvedPatientUuid: UUID_REGEX.test(cleanId) ? cleanId : null };
    }

    return { allowed: false, resolvedPatientUuid: null, reason: 'PATIENT_ACCESS_DENIED' };
  } catch {
    return { allowed: false, resolvedPatientUuid: null, reason: 'PATIENT_ACCESS_CHECK_FAILED' };
  }
}

export interface ClinicalAuditEvent {
  req: ClinicalAuthenticatedRequest;
  actor?: {
    authUserId?: string | null;
    usuarioId?: string | null;
    role?: string | null;
  };
  acao: 'READ' | 'CREATE' | 'UPDATE' | 'DELETE' | 'AI_ANALYSIS' | 'ACCESS_DENIED';
  recursoTipo: 'prontuario' | 'sessao_clinica' | 'telemetria' | 'laudo_ia';
  recursoId?: string | null;
  pacienteProntuario?: string | null;
  statusHttp: number;
  metadados?: Record<string, unknown>;
}

export async function recordClinicalAudit(event: ClinicalAuditEvent): Promise<void> {
  const adminClient = getSupabaseAdminClient();
  const user = event.req.clinicalUser;
  const actorUsuarioId = event.actor?.usuarioId ?? user?.usuarioId ?? null;
  const actorAuthUserId = event.actor?.authUserId ?? user?.authUserId ?? null;
  const actorRole = event.actor?.role ?? user?.role ?? null;

  if (!adminClient) {
    return;
  }

  try {
    const { error } = await adminClient.from('auditoria_clinica').insert({
      usuario_id: actorUsuarioId,
      auth_user_id: actorAuthUserId,
      usuario_role: actorRole,
      acao: event.acao,
      recurso_tipo: event.recursoTipo,
      recurso_id: event.recursoId ? String(event.recursoId).slice(0, 120) : null,
      paciente_prontuario: event.pacienteProntuario ? String(event.pacienteProntuario).slice(0, 50) : null,
      rota_api: event.req.path,
      metodo_http: event.req.method,
      status_http: event.statusHttp,
      ip_origem: getClientIp(event.req).slice(0, 64),
      user_agent: String(event.req.headers['user-agent'] || '').slice(0, 255),
      metadados: event.metadados || {},
    });

    if (error) {
      logger.warn('clinical_audit_insert_failed', { reason: error.message });
    }
  } catch (err: any) {
    logger.warn('clinical_audit_insert_exception', { reason: err?.message || 'unknown' });
  }
}

export async function requireClinicalRole(
  req: ClinicalAuthenticatedRequest,
  res: Response,
  next: () => void
) {
  const authHeader = req.headers.authorization;
  const bearerMatch = typeof authHeader === 'string' ? authHeader.match(/^Bearer\s+(.+)$/i) : null;
  const token = bearerMatch?.[1]?.trim();

  if (!token) {
    return res.status(401).json({
      success: false,
      error: 'Autenticação obrigatória: informe um token JWT válido de sessão no cabeçalho Authorization.',
      code: 'AUTH_TOKEN_REQUIRED',
    });
  }

  const supabaseClient = createSupabaseClientForToken(token);
  if (!supabaseClient) {
    return res.status(401).json({
      success: false,
      error: 'Serviço de autenticação Supabase não configurado no servidor. Acesso clínico bloqueado.',
      code: 'AUTH_PROVIDER_UNAVAILABLE',
    });
  }

  try {
    const { data: authData, error: authError } = await supabaseClient.auth.getUser(token);
    if (authError || !authData?.user) {
      return res.status(401).json({
        success: false,
        error: 'Token de sessão inválido ou expirado. Realize login novamente.',
        code: 'INVALID_AUTH_TOKEN',
      });
    }

    const authUser = authData.user;

    // M-05: exige e-mail confirmado no Supabase Auth (bloqueia pre-takeover por contas não verificadas)
    if (!authUser.email_confirmed_at) {
      return res.status(403).json({
        success: false,
        error: 'Conta com e-mail não confirmado. Confirme seu cadastro antes de acessar rotas clínicas.',
        code: 'EMAIL_NOT_CONFIRMED',
      });
    }

    const lookupClient = getSupabaseAdminClient() || supabaseClient;

    let { data: usuario, error: userError } = await lookupClient
      .from('usuarios')
      .select('id, email, role, ativo, auth_user_id')
      .eq('auth_user_id', authUser.id)
      .maybeSingle();

    if (!usuario && !userError && authUser.email) {
      const { data: usuarioByEmail, error: emailLookupError } = await lookupClient
        .from('usuarios')
        .select('id, email, role, ativo, auth_user_id')
        .eq('email', authUser.email.toLowerCase())
        .is('auth_user_id', null)
        .maybeSingle();

      if (!emailLookupError && usuarioByEmail) {
        usuario = usuarioByEmail;
      }
    }

    if (userError || !usuario || usuario.ativo === false) {
      return res.status(403).json({
        success: false,
        error: 'Usuário autenticado sem perfil clínico ativo cadastrado na tabela usuarios.',
        code: 'CLINICAL_PROFILE_NOT_FOUND',
      });
    }

    if (usuario.role !== 'admin' && usuario.role !== 'terapeuta') {
      await recordClinicalAudit({
        req,
        actor: {
          authUserId: authUser.id,
          usuarioId: usuario.id,
          role: usuario.role,
        },
        acao: 'ACCESS_DENIED',
        recursoTipo: 'prontuario',
        statusHttp: 403,
        metadados: { motivo: 'papel_nao_autorizado', role_atual: usuario.role },
      });

      return res.status(403).json({
        success: false,
        error: 'Acesso negado: rotas clínicas, telemetria e laudos são restritos a terapeutas e administradores.',
        code: 'CLINICAL_ROLE_REQUIRED',
      });
    }

    req.clinicalUser = {
      authUserId: authUser.id,
      usuarioId: usuario.id,
      email: usuario.email,
      role: usuario.role,
      accessToken: token,
    };

    return next();
  } catch (err: any) {
    logger.error('auth_jwt_validation_error', { reason: err?.message || 'unknown' });
    return res.status(401).json({
      success: false,
      error: 'Não foi possível validar a sessão clínica.',
      code: 'AUTH_VALIDATION_FAILED',
    });
  }
}
