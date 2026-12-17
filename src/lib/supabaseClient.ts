/**
 * Supabase Client Integration for Sonikra Musicoterapia Neurológica
 * Provides full isomorphic access to Supabase Auth and PostgREST APIs.
 * Supports environment variables (VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY)
 * and interactive runtime configuration with local persistence.
 */

export interface SupabaseConfig {
  url: string;
  anonKey: string;
  isConfigured: boolean;
}

export interface SupabaseSession {
  access_token: string;
  token_type: string;
  expires_in: number;
  refresh_token: string;
  user: {
    id: string;
    aud: string;
    role: string;
    email: string;
    email_confirmed_at?: string;
    user_metadata?: Record<string, any>;
  };
}

export interface SupabaseResponse<T = any> {
  data: T | null;
  error: { message: string; code?: string; status?: number } | null;
}

const STORAGE_KEY_URL = 'sonikra_supabase_url';
const STORAGE_KEY_KEY = 'sonikra_supabase_anon_key';
const STORAGE_KEY_SESSION = 'sonikra_supabase_session';

/**
 * Sanitiza a URL do Supabase para corrigir erros comuns de digitação
 * como https:// duplicado ou inclusão indevida de /rest/v1 ao final.
 */
export function sanitizeSupabaseUrl(rawUrl: string): string {
  if (!rawUrl) return '';
  let cleaned = rawUrl.trim();
  // Corrige repetição de protocolo como https://https://
  cleaned = cleaned.replace(/^(https?:\/\/)+/i, 'https://');
  // Remove terminação indevida de endpoint REST /rest/v1
  cleaned = cleaned.replace(/\/rest\/v1\/?$/i, '');
  // Remove barras extras ao final
  cleaned = cleaned.replace(/\/+$/, '');
  return cleaned;
}

export function isAllowedSupabaseUrl(rawUrl: string): boolean {
  if (!rawUrl) return false;
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol === 'https:' && /^[a-z0-9-]+\.supabase\.co$/i.test(parsed.hostname)) {
      return true;
    }
    if (
      import.meta.env.DEV &&
      (parsed.protocol === 'http:' || parsed.protocol === 'https:') &&
      (parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1')
    ) {
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

export function isJwtExpired(token: string, clockSkewSeconds = 15): boolean {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return false;
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=');
    const decoded =
      typeof atob === 'function'
        ? atob(padded)
        : Buffer.from(padded, 'base64').toString('utf-8');
    const payload = JSON.parse(decoded) as { exp?: number };
    if (typeof payload.exp !== 'number') return false;
    const nowSeconds = Math.floor(Date.now() / 1000);
    return nowSeconds >= payload.exp - clockSkewSeconds;
  } catch {
    return true;
  }
}

/**
 * Retrieve active Supabase connection parameters
 * Em produção, ignora overrides em localStorage para evitar redirecionamento de credenciais (H-02).
 */
export function getSupabaseConfig(): SupabaseConfig {
  let url = '';
  let anonKey = '';

  if (typeof window !== 'undefined' && import.meta.env.DEV) {
    const storedUrl = sanitizeSupabaseUrl(localStorage.getItem(STORAGE_KEY_URL) || '');
    if (storedUrl && isAllowedSupabaseUrl(storedUrl)) {
      url = storedUrl;
      anonKey = localStorage.getItem(STORAGE_KEY_KEY) || '';
    }
  }

  // Fallback to Vite env variables if not overridden in DEV localStorage
  if (!url) {
    url = import.meta.env.VITE_SUPABASE_URL || '';
  }
  if (!anonKey) {
    anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';
  }

  // Clean trailing slashes & normalize URL
  url = sanitizeSupabaseUrl(url);
  anonKey = anonKey.trim();

  const isConfigured =
    Boolean(url) &&
    Boolean(anonKey) &&
    !url.includes('seu-projeto') &&
    !anonKey.includes('sua-chave');

  return { url, anonKey, isConfigured };
}

/**
 * Save new Supabase connection parameters (somente em desenvolvimento local e para hosts Supabase válidos)
 */
export function setSupabaseConfig(url: string, anonKey: string): void {
  if (typeof window === 'undefined' || !import.meta.env.DEV) return;
  const cleanUrl = sanitizeSupabaseUrl(url);
  const cleanKey = anonKey.trim();

  if (cleanUrl && isAllowedSupabaseUrl(cleanUrl)) {
    localStorage.setItem(STORAGE_KEY_URL, cleanUrl);
  } else {
    localStorage.removeItem(STORAGE_KEY_URL);
  }

  if (cleanKey) {
    localStorage.setItem(STORAGE_KEY_KEY, cleanKey);
  } else {
    localStorage.removeItem(STORAGE_KEY_KEY);
  }
}

/**
 * Remove custom connection parameters and reset to env defaults
 */
export function resetSupabaseConfig(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(STORAGE_KEY_URL);
  localStorage.removeItem(STORAGE_KEY_KEY);
  localStorage.removeItem(STORAGE_KEY_SESSION);
}

/**
 * Test connectivity with Supabase project
 */
export async function testSupabaseConnection(
  customUrl?: string,
  customKey?: string
): Promise<{ ok: boolean; latencyMs: number; error?: string }> {
  const config = getSupabaseConfig();
  const targetUrl = sanitizeSupabaseUrl(customUrl || config.url);
  const targetKey = (customKey || config.anonKey).trim();

  if (!targetUrl || !targetKey) {
    return { ok: false, latencyMs: 0, error: 'URL ou Chave Anônima não fornecidas.' };
  }

  const start = performance.now();
  try {
    // Ping Supabase PostgREST root schema endpoint
    const response = await fetch(`${targetUrl}/rest/v1/`, {
      method: 'GET',
      headers: {
        apikey: targetKey,
        Authorization: `Bearer ${targetKey}`,
      },
    });

    const latencyMs = Math.round(performance.now() - start);

    if (response.ok || response.status === 200 || response.status === 404) {
      return { ok: true, latencyMs };
    }

    if (response.status === 401 || response.status === 403) {
      return {
        ok: false,
        latencyMs,
        error: 'Chave de API (Anon Key) inválida ou expirada no Supabase.',
      };
    }

    return {
      ok: false,
      latencyMs,
      error: `Supabase retornou status HTTP ${response.status}: ${response.statusText}`,
    };
  } catch (err: any) {
    const latencyMs = Math.round(performance.now() - start);
    return {
      ok: false,
      latencyMs,
      error: err.message || 'Falha de conexão com a URL do Supabase.',
    };
  }
}

/**
 * Fluent Query Builder for Supabase PostgREST
 */
class SupabaseQueryBuilder<T = any> {
  private tableName: string;
  private selectedColumns: string = '*';
  private filters: Array<{ column: string; op: string; value: any }> = [];
  private orderConfig: { column: string; ascending: boolean } | null = null;
  private limitCount: number | null = null;
  private isSingleResult: boolean = false;
  private action: 'select' | 'insert' | 'update' | 'delete' = 'select';
  private payload: any = null;

  constructor(tableName: string) {
    if (!/^[a-zA-Z0-9_]+$/.test(tableName)) {
      throw new Error(`Identificador de tabela inválido: ${tableName}`);
    }
    this.tableName = tableName;
  }

  select(columns: string = '*'): this {
    this.action = 'select';
    if (columns !== '*' && !/^[a-zA-Z0-9_,\s*]+$/.test(columns)) {
      throw new Error(`Identificador de colunas inválido: ${columns}`);
    }
    this.selectedColumns = columns;
    return this;
  }

  insert(values: any): this {
    this.action = 'insert';
    this.payload = values;
    return this;
  }

  update(values: any): this {
    this.action = 'update';
    this.payload = values;
    return this;
  }

  delete(): this {
    this.action = 'delete';
    return this;
  }

  eq(column: string, value: any): this {
    if (!/^[a-zA-Z0-9_]+$/.test(column)) {
      throw new Error(`Identificador de coluna inválido: ${column}`);
    }
    this.filters.push({ column, op: 'eq', value });
    return this;
  }

  order(column: string, { ascending = true }: { ascending?: boolean } = {}): this {
    if (!/^[a-zA-Z0-9_]+$/.test(column)) {
      throw new Error(`Identificador de coluna de ordenação inválido: ${column}`);
    }
    this.orderConfig = { column, ascending };
    return this;
  }

  limit(count: number): this {
    this.limitCount = count;
    return this;
  }

  single(): this {
    this.isSingleResult = true;
    return this;
  }

  private buildUrl(baseUrl: string): string {
    const url = new URL(`${baseUrl}/rest/v1/${this.tableName}`);

    if (this.action === 'select') {
      url.searchParams.set('select', this.selectedColumns);
    }

    for (const filter of this.filters) {
      url.searchParams.set(filter.column, `${filter.op}.${encodeURIComponent(filter.value)}`);
    }

    if (this.orderConfig) {
      url.searchParams.set(
        'order',
        `${this.orderConfig.column}.${this.orderConfig.ascending ? 'asc' : 'desc'}`
      );
    }

    if (this.limitCount !== null) {
      url.searchParams.set('limit', String(this.limitCount));
    }

    return url.toString();
  }

  async then<TResult1 = SupabaseResponse<T>, TResult2 = never>(
    onfulfilled?: ((value: SupabaseResponse<T>) => TResult1 | PromiseLike<TResult1>) | null,
    onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | null
  ): Promise<TResult1 | TResult2> {
    const config = getSupabaseConfig();

    if (!config.isConfigured) {
      const mockResult: SupabaseResponse<T> = {
        data: null,
        error: { message: 'Supabase não configurado. Operando em modo offline/demo.' },
      };
      return Promise.resolve(mockResult).then(onfulfilled, onrejected);
    }

    let token = config.anonKey;
    if (typeof window !== 'undefined') {
      const sessionRaw = localStorage.getItem(STORAGE_KEY_SESSION);
      if (sessionRaw) {
        try {
          const session = JSON.parse(sessionRaw);
          if (session?.access_token) {
            token = session.access_token;
          }
        } catch {}
      }
    }

    const headers: Record<string, string> = {
      apikey: config.anonKey,
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    };

    if (this.action === 'insert' || this.action === 'update') {
      headers['Prefer'] = 'return=representation';
    }

    if (this.isSingleResult) {
      headers['Accept'] = 'application/vnd.pgrst.object+json';
    }

    let method = 'GET';
    let body: string | undefined = undefined;

    if (this.action === 'insert') {
      method = 'POST';
      body = JSON.stringify(this.payload);
    } else if (this.action === 'update') {
      method = 'PATCH';
      body = JSON.stringify(this.payload);
    } else if (this.action === 'delete') {
      method = 'DELETE';
    }

    try {
      const targetUrl = this.buildUrl(config.url);
      const res = await fetch(targetUrl, { method, headers, body });

      if (!res.ok) {
        let errorMsg = `Erro ${res.status}: ${res.statusText}`;
        try {
          const errData = await res.json();
          if (errData?.message) errorMsg = errData.message;
          if (errData?.details) errorMsg += ` (${errData.details})`;
        } catch {}
        const result: SupabaseResponse<T> = {
          data: null,
          error: { message: errorMsg, status: res.status },
        };
        return Promise.resolve(result).then(onfulfilled, onrejected);
      }

      if (res.status === 204) {
        return Promise.resolve({ data: null, error: null } as SupabaseResponse<T>).then(
          onfulfilled,
          onrejected
        );
      }

      const data = await res.json();
      return Promise.resolve({ data, error: null } as SupabaseResponse<T>).then(
        onfulfilled,
        onrejected
      );
    } catch (err: any) {
      const result: SupabaseResponse<T> = {
        data: null,
        error: { message: err.message || 'Falha de rede ao consultar Supabase.' },
      };
      return Promise.resolve(result).then(onfulfilled, onrejected);
    }
  }
}

/**
 * Sonikra Supabase Client Object
 */
export const supabase = {
  isConfigured: () => getSupabaseConfig().isConfigured,
  getConfig: getSupabaseConfig,
  setConfig: setSupabaseConfig,
  resetConfig: resetSupabaseConfig,
  testConnection: testSupabaseConnection,

  /**
   * PostgREST Database Table accessor
   */
  from: <T = any>(table: string) => new SupabaseQueryBuilder<T>(table),

  /**
   * Supabase Auth client implementation
   */
  auth: {
    async signInWithPassword({
      email,
      password,
    }: {
      email: string;
      password: string;
    }): Promise<SupabaseResponse<{ user: any; session: SupabaseSession }>> {
      const config = getSupabaseConfig();
      if (!config.isConfigured) {
        return {
          data: null,
          error: { message: 'Supabase não configurado. Utilizando autenticação local demo.' },
        };
      }

      try {
        const res = await fetch(`${config.url}/auth/v1/token?grant_type=password`, {
          method: 'POST',
          headers: {
            apikey: config.anonKey,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ email, password }),
        });

        const data = await res.json();

        if (!res.ok) {
          return {
            data: null,
            error: {
              message: data.error_description || data.message || 'Credenciais inválidas no Supabase.',
              status: res.status,
            },
          };
        }

        if (typeof window !== 'undefined') {
          localStorage.setItem(STORAGE_KEY_SESSION, JSON.stringify(data));
        }

        return {
          data: { user: data.user, session: data },
          error: null,
        };
      } catch (err: any) {
        return {
          data: null,
          error: { message: err.message || 'Erro de rede ao conectar com Supabase Auth.' },
        };
      }
    },

    async signUp({
      email,
      password,
      options,
    }: {
      email: string;
      password: string;
      options?: { data?: Record<string, any> };
    }): Promise<SupabaseResponse<{ user: any; session: SupabaseSession | null }>> {
      const config = getSupabaseConfig();
      if (!config.isConfigured) {
        return {
          data: null,
          error: { message: 'Supabase não configurado.' },
        };
      }

      try {
        const res = await fetch(`${config.url}/auth/v1/signup`, {
          method: 'POST',
          headers: {
            apikey: config.anonKey,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            email,
            password,
            data: options?.data || {},
          }),
        });

        const data = await res.json();
        if (!res.ok) {
          return {
            data: null,
            error: { message: data.message || 'Erro ao criar conta no Supabase.' },
          };
        }

        return { data: { user: data.user, session: data.session || null }, error: null };
      } catch (err: any) {
        return {
          data: null,
          error: { message: err.message || 'Falha de rede ao cadastrar no Supabase.' },
        };
      }
    },

    async signOut(): Promise<{ error: any }> {
      const config = getSupabaseConfig();
      if (typeof window !== 'undefined') {
        const sessionRaw = localStorage.getItem(STORAGE_KEY_SESSION);
        if (sessionRaw && config.isConfigured) {
          try {
            const session = JSON.parse(sessionRaw);
            await fetch(`${config.url}/auth/v1/logout`, {
              method: 'POST',
              headers: {
                apikey: config.anonKey,
                Authorization: `Bearer ${session.access_token}`,
              },
            });
          } catch {}
        }
        localStorage.removeItem(STORAGE_KEY_SESSION);
      }
      return { error: null };
    },

    getSession(): SupabaseSession | null {
      if (typeof window === 'undefined') return null;
      const raw = localStorage.getItem(STORAGE_KEY_SESSION);
      if (!raw) return null;
      try {
        return JSON.parse(raw);
      } catch {
        return null;
      }
    },

    getUser(): any | null {
      const session = this.getSession();
      return session?.user || null;
    },

    getAccessToken(): string | null {
      const session = this.getSession();
      const token = session?.access_token || null;
      if (!token) return null;
      if (isJwtExpired(token)) {
        if (typeof window !== 'undefined') {
          localStorage.removeItem(STORAGE_KEY_SESSION);
        }
        return null;
      }
      return token;
    },

    async verifyCurrentUser(): Promise<{ id: string; email?: string } | null> {
      const config = getSupabaseConfig();
      const token = this.getAccessToken();
      if (!config.isConfigured || !token) return null;

      try {
        const res = await fetch(`${config.url}/auth/v1/user`, {
          method: 'GET',
          headers: {
            apikey: config.anonKey,
            Authorization: `Bearer ${token}`,
          },
        });
        if (!res.ok) {
          if (typeof window !== 'undefined') {
            localStorage.removeItem(STORAGE_KEY_SESSION);
          }
          return null;
        }
        const user = await res.json();
        return user?.id ? { id: user.id, email: user.email } : null;
      } catch {
        return null;
      }
    },
  },
};

/**
 * Retorna cabeçalho Authorization com o JWT ativo da sessão Supabase.
 */
export function getAuthHeaders(): Record<string, string> {
  const token = supabase.auth.getAccessToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export default supabase;
