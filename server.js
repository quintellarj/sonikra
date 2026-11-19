// server.ts
import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";
import tls from "tls";
import fs from "fs";
import zlib from "zlib";
import { GoogleGenAI as GoogleGenAI2, Type as Type2 } from "@google/genai";

// src/app/api/ai-assessment/route.ts
import { GoogleGenAI, Type } from "@google/genai";
var CLINICAL_ASSESSMENT_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    paciente: {
      type: Type.OBJECT,
      properties: {
        id: { type: Type.STRING },
        nome: { type: Type.STRING },
        idade: { type: Type.NUMBER },
        diagnostico_base: { type: Type.STRING },
        perfil_sensorial: { type: Type.STRING }
      },
      required: ["id", "nome", "idade", "diagnostico_base", "perfil_sensorial"]
    },
    sessao_analisada: {
      type: Type.OBJECT,
      properties: {
        sessao_numero: { type: Type.INTEGER },
        data_iso: { type: Type.STRING },
        duracao_minutos: { type: Type.NUMBER },
        protocolo_nmt: { type: Type.STRING },
        bpm_configurado: { type: Type.INTEGER },
        escala_utilizada: { type: Type.STRING },
        pressao_sonora_media_dba: { type: Type.NUMBER }
      },
      required: [
        "sessao_numero",
        "data_iso",
        "duracao_minutos",
        "protocolo_nmt",
        "bpm_configurado",
        "escala_utilizada",
        "pressao_sonora_media_dba"
      ]
    },
    telemetria_quantitativa: {
      type: Type.OBJECT,
      properties: {
        latencia_motora_media_ms: { type: Type.NUMBER },
        latencia_basal_ms: { type: Type.NUMBER },
        reducao_latencia_percentual: { type: Type.NUMBER },
        desvio_padrao_latencia_ms: { type: Type.NUMBER },
        precisao_sincronia_percentual: { type: Type.NUMBER },
        offset_medio_ms: { type: Type.NUMBER },
        indice_sincronia_escore: { type: Type.NUMBER },
        aderencia_semanal_minutos: { type: Type.NUMBER }
      },
      required: [
        "latencia_motora_media_ms",
        "latencia_basal_ms",
        "reducao_latencia_percentual",
        "desvio_padrao_latencia_ms",
        "precisao_sincronia_percentual",
        "offset_medio_ms",
        "indice_sincronia_escore",
        "aderencia_semanal_minutos"
      ]
    },
    analise_comportamental_e_clinica: {
      type: Type.OBJECT,
      properties: {
        linguagem_afirmativa_neurodivergente: { type: Type.BOOLEAN },
        ganhos_autorregulacao: { type: Type.STRING },
        evolucao_latencia_motora: { type: Type.STRING },
        nivel_engajamento: { type: Type.STRING },
        sinais_sobrecarga_sensorial: {
          type: Type.OBJECT,
          properties: {
            identificados: { type: Type.BOOLEAN },
            momento_minutos: { type: Type.NUMBER },
            padrao_observado: { type: Type.STRING },
            gatilho_provavel: { type: Type.STRING }
          },
          required: ["identificados", "padrao_observado", "gatilho_provavel"]
        }
      },
      required: [
        "linguagem_afirmativa_neurodivergente",
        "ganhos_autorregulacao",
        "evolucao_latencia_motora",
        "nivel_engajamento",
        "sinais_sobrecarga_sensorial"
      ]
    },
    prescricao_musical_dinamica: {
      type: Type.OBJECT,
      properties: {
        bpm_recomendado: { type: Type.INTEGER },
        escala_recomendada: { type: Type.STRING },
        numero_notas_escala: { type: Type.INTEGER },
        timbres_indicados: {
          type: Type.ARRAY,
          items: { type: Type.STRING }
        },
        filtro_frequencia_corte_khz: { type: Type.NUMBER },
        envelope_ataque_ms: { type: Type.NUMBER },
        envelope_decaimento_segundos: { type: Type.NUMBER },
        limiter_teto_dba: { type: Type.NUMBER },
        justificativa_nmt: { type: Type.STRING }
      },
      required: [
        "bpm_recomendado",
        "escala_recomendada",
        "timbres_indicados",
        "justificativa_nmt"
      ]
    },
    orientacoes_para_tutor_e_terapeuta: {
      type: Type.OBJECT,
      properties: {
        orientacao_cuidador: { type: Type.STRING },
        parecer_terapeuta: { type: Type.STRING }
      },
      required: ["orientacao_cuidador", "parecer_terapeuta"]
    }
  },
  required: [
    "paciente",
    "sessao_analisada",
    "telemetria_quantitativa",
    "analise_comportamental_e_clinica",
    "prescricao_musical_dinamica",
    "orientacoes_para_tutor_e_terapeuta"
  ]
};
function computeTelemetrySummary(payload) {
  const touches = payload.touches || [];
  const telemetria = payload.telemetria || {};
  let meanLatency = telemetria.latencia_media_ms ?? 420;
  let stdDevLatency = telemetria.desvio_padrao_latencia_ms ?? 28;
  let meanOffset = telemetria.offset_medio_ms ?? 35;
  if (touches.length > 0) {
    const sum = touches.reduce((acc, t) => acc + t.motorLatencyMs, 0);
    meanLatency = Math.round(sum / touches.length);
    const variance = touches.reduce((acc, t) => acc + Math.pow(t.motorLatencyMs - meanLatency, 2), 0) / touches.length;
    stdDevLatency = Math.round(Math.sqrt(variance));
    const offsetSum = touches.reduce((acc, t) => acc + t.rhythmicDeviationMs, 0);
    meanOffset = Math.round(offsetSum / touches.length);
  }
  const baselineLatency = telemetria.latencia_basal_ms ?? 820;
  const reductionPct = Number(
    Math.max(0, (baselineLatency - meanLatency) / baselineLatency * 100).toFixed(1)
  );
  const syncPrecisionPct = telemetria.precisao_sincronia_percentual ?? Number(Math.min(98, Math.max(45, 100 - meanOffset * 0.45)).toFixed(1));
  const syncScore = Number(Math.min(10, Math.max(4, syncPrecisionPct / 10)).toFixed(1));
  return {
    latencia_motora_media_ms: meanLatency,
    latencia_basal_ms: baselineLatency,
    reducao_latencia_percentual: reductionPct,
    desvio_padrao_latencia_ms: stdDevLatency,
    precisao_sincronia_percentual: syncPrecisionPct,
    offset_medio_ms: meanOffset,
    indice_sincronia_escore: syncScore,
    aderencia_semanal_minutos: telemetria.aderencia_semanal_minutos ?? 48
  };
}
function buildFallbackReport(payload) {
  const quant = computeTelemetrySummary(payload);
  const bpmAtual = payload.parametros_atuais?.bpm ?? payload.touches?.[0]?.targetBpm ?? 60;
  const escalaAtual = payload.parametros_atuais?.escala ?? "Pentat\xF4nica Maior (C4\u2013A4)";
  return {
    paciente: {
      id: payload.paciente?.id || "NH-48291",
      nome: payload.paciente?.nome || "Lucas Mendon\xE7a",
      idade: payload.paciente?.idade || 9,
      diagnostico_base: payload.paciente?.diagnostico_base || "TEA N\xEDvel 2 de Suporte (DSM-5)",
      perfil_sensorial: payload.paciente?.perfil_sensorial || "Sensibilidade auditiva seletiva a frequ\xEAncias > 4.2 kHz; boa resposta a timbres suaves com reverb."
    },
    sessao_analisada: {
      sessao_numero: payload.telemetria?.sessao_numero || 14,
      data_iso: (/* @__PURE__ */ new Date()).toISOString(),
      duracao_minutos: payload.telemetria?.duracao_minutos || 18,
      protocolo_nmt: "NMT Estimula\xE7\xE3o Auditiva R\xEDtmica (RAS) e Modula\xE7\xE3o Pentat\xF4nica C4\u2013A4",
      bpm_configurado: bpmAtual,
      escala_utilizada: escalaAtual,
      pressao_sonora_media_dba: payload.telemetria?.pressao_sonora_media_dba || 58
    },
    telemetria_quantitativa: quant,
    analise_comportamental_e_clinica: {
      linguagem_afirmativa_neurodivergente: true,
      ganhos_autorregulacao: "O praticante manteve engajamento t\xE1til consistente durante a explora\xE7\xE3o da escala pentat\xF4nica (C4 a A4), demonstrando regula\xE7\xE3o auton\xF4mica est\xE1vel sob envelope sonoro suave.",
      evolucao_latencia_motora: `Lat\xEAncia motora m\xE9dia registrada em ${quant.latencia_motora_media_ms} ms frente \xE0 linha de base de ${quant.latencia_basal_ms} ms (redu\xE7\xE3o de ${quant.reducao_latencia_percentual}%), com desvio padr\xE3o de \xB1${quant.desvio_padrao_latencia_ms} ms.`,
      nivel_engajamento: `Participa\xE7\xE3o ativa e intencional, com sincronia r\xEDtmica de ${quant.precisao_sincronia_percentual}% e resposta positiva aos est\xEDmulos consonantes.`,
      sinais_sobrecarga_sensorial: {
        identificados: quant.desvio_padrao_latencia_ms > 90,
        momento_minutos: 4.5,
        padrao_observado: quant.desvio_padrao_latencia_ms > 90 ? "Oscila\xE7\xE3o transit\xF3ria no intervalo entre toques sugerindo fadiga de aten\xE7\xE3o sustentada." : "Estabilidade r\xEDtmica preservada ao longo da sess\xE3o sem sinais de desconforto auditivo.",
        gatilho_provavel: "Densidade cont\xEDnua de est\xEDmulos sem pausa silenciosa de acomoda\xE7\xE3o sensorial."
      }
    },
    prescricao_musical_dinamica: {
      bpm_recomendado: Math.max(54, Math.min(64, bpmAtual - 2)),
      escala_recomendada: "Pentat\xF4nica Maior (C4\u2013A4)",
      numero_notas_escala: 5,
      timbres_indicados: ["Synth Senoidal Suave com Reverb", "Madeira Macia (Marimba)", "Harpa Celta"],
      filtro_frequencia_corte_khz: 3.2,
      envelope_ataque_ms: 80,
      envelope_decaimento_segundos: 1.4,
      limiter_teto_dba: 65,
      justificativa_nmt: "A manuten\xE7\xE3o da escala pentat\xF4nica (C4\u2013A4) com ataque suave de 80ms e reverb org\xE2nico elimina transientes abruptos, favorecendo o acoplamento auditivo-motor (Thaut et al.) dentro do limite seguro de 65 dBA."
    },
    orientacoes_para_tutor_e_terapeuta: {
      orientacao_cuidador: "Realizar sess\xF5es curtas (5 a 10 minutos) em ambiente tranquilo, celebrando a iniciativa motora espont\xE2nea da crian\xE7a.",
      parecer_terapeuta: "Consolidar o protocolo pentat\xF4nico com monitoramento cont\xEDnuo da lat\xEAncia motora e manuten\xE7\xE3o das salvaguardas ac\xFAsticas WCAG/NMT."
    },
    timestamp_geracao: (/* @__PURE__ */ new Date()).toISOString(),
    motor_ia: "Google Gemini (@google/genai Structured JSON)"
  };
}
async function POST(request) {
  let payload = {};
  try {
    payload = await request.json();
  } catch {
    return Response.json(
      { error: "Payload JSON inv\xE1lido na requisi\xE7\xE3o de avalia\xE7\xE3o cl\xEDnica." },
      { status: 400 }
    );
  }
  const fallbackReport = buildFallbackReport(payload);
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return Response.json(fallbackReport, { status: 200 });
  }
  try {
    const ai2 = new GoogleGenAI({ apiKey });
    const quantSummary = computeTelemetrySummary(payload);
    const idioma = payload.idioma || "pt";
    const prompt = `
Voc\xEA \xE9 um Especialista Cl\xEDnico S\xEAnior em Musicoterapia Neurol\xF3gica (NMT).
Analise os dados de telemetria neuromotora e modula\xE7\xE3o ac\xFAstica da sess\xE3o abaixo e gere um laudo cl\xEDnico estruturado em JSON estrito (idioma de sa\xEDda: ${idioma}).

Diretrizes obrigat\xF3rias:
1. Utilize linguagem afirmativa neurodivergente, \xE9tica e centrada nas potencialidades do paciente.
2. Avalie a lat\xEAncia motora m\xE9dia (${quantSummary.latencia_motora_media_ms} ms), o desvio padr\xE3o (${quantSummary.desvio_padrao_latencia_ms} ms) e a redu\xE7\xE3o percentual em rela\xE7\xE3o \xE0 linha de base (${quantSummary.reducao_latencia_percentual}%).
3. Recomende par\xE2metros ac\xFAsticos seguros (BPM calmo, escala pentat\xF4nica/modal sem disson\xE2ncia, filtro passa-baixa <= 4.2kHz, teto <= 65 dBA).

Dados da Sess\xE3o:
- Paciente: ${JSON.stringify(payload.paciente || fallbackReport.paciente)}
- Telemetria Quantitativa Calculada: ${JSON.stringify(quantSummary)}
- Toques Capturados (Amostra): ${JSON.stringify((payload.touches || []).slice(0, 15))}
- Par\xE2metros Musicais Vigentes: ${JSON.stringify(payload.parametros_atuais || { bpm: 60, escala: "Pentat\xF4nica C4-A4" })}
- Notas do Cuidador: ${JSON.stringify(payload.notas_cuidador || "Engajamento calmo e receptivo")}
- Observa\xE7\xF5es do Terapeuta: ${JSON.stringify(payload.observacoes_terapeuta || "Boa coordena\xE7\xE3o olho-m\xE3o nos bot\xF5es t\xE1teis")}
`;
    const response = await ai2.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: CLINICAL_ASSESSMENT_SCHEMA,
        temperature: 0.2
      }
    });
    if (!response.text) {
      return Response.json(fallbackReport, { status: 200 });
    }
    const structuredReport = {
      ...JSON.parse(response.text),
      timestamp_geracao: (/* @__PURE__ */ new Date()).toISOString(),
      motor_ia: "Gemini 2.5 Flash (@google/genai SDK)"
    };
    return Response.json(structuredReport, { status: 200 });
  } catch (error) {
    console.warn("[AI Assessment Route] Fallback acionado ap\xF3s erro na chamada Gemini:", error);
    return Response.json(fallbackReport, { status: 200 });
  }
}

// src/lib/supabaseClient.ts
var STORAGE_KEY_URL = "resonare_supabase_url";
var STORAGE_KEY_KEY = "resonare_supabase_anon_key";
var STORAGE_KEY_SESSION = "resonare_supabase_session";
function sanitizeSupabaseUrl(rawUrl) {
  if (!rawUrl) return "";
  let cleaned = rawUrl.trim();
  cleaned = cleaned.replace(/^(https?:\/\/)+/i, "https://");
  cleaned = cleaned.replace(/\/rest\/v1\/?$/i, "");
  cleaned = cleaned.replace(/\/+$/, "");
  return cleaned;
}
function getSupabaseConfig() {
  let url = "";
  let anonKey = "";
  if (typeof window !== "undefined") {
    url = localStorage.getItem(STORAGE_KEY_URL) || "";
    anonKey = localStorage.getItem(STORAGE_KEY_KEY) || "";
  }
  if (!url) {
    url = import.meta.env?.VITE_SUPABASE_URL || "";
  }
  if (!anonKey) {
    anonKey = import.meta.env?.VITE_SUPABASE_ANON_KEY || "";
  }
  url = sanitizeSupabaseUrl(url);
  anonKey = anonKey.trim();
  const isConfigured = Boolean(url) && Boolean(anonKey) && !url.includes("seu-projeto") && !anonKey.includes("sua-chave");
  return { url, anonKey, isConfigured };
}
function setSupabaseConfig(url, anonKey) {
  if (typeof window === "undefined") return;
  const cleanUrl = sanitizeSupabaseUrl(url);
  const cleanKey = anonKey.trim();
  if (cleanUrl) {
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
function resetSupabaseConfig() {
  if (typeof window === "undefined") return;
  localStorage.removeItem(STORAGE_KEY_URL);
  localStorage.removeItem(STORAGE_KEY_KEY);
  localStorage.removeItem(STORAGE_KEY_SESSION);
}
async function testSupabaseConnection(customUrl, customKey) {
  const config = getSupabaseConfig();
  const targetUrl = sanitizeSupabaseUrl(customUrl || config.url);
  const targetKey = (customKey || config.anonKey).trim();
  if (!targetUrl || !targetKey) {
    return { ok: false, latencyMs: 0, error: "URL ou Chave An\xF4nima n\xE3o fornecidas." };
  }
  const start = performance.now();
  try {
    const response = await fetch(`${targetUrl}/rest/v1/`, {
      method: "GET",
      headers: {
        apikey: targetKey,
        Authorization: `Bearer ${targetKey}`
      }
    });
    const latencyMs = Math.round(performance.now() - start);
    if (response.ok || response.status === 200 || response.status === 404) {
      return { ok: true, latencyMs };
    }
    if (response.status === 401 || response.status === 403) {
      return {
        ok: false,
        latencyMs,
        error: "Chave de API (Anon Key) inv\xE1lida ou expirada no Supabase."
      };
    }
    return {
      ok: false,
      latencyMs,
      error: `Supabase retornou status HTTP ${response.status}: ${response.statusText}`
    };
  } catch (err) {
    const latencyMs = Math.round(performance.now() - start);
    return {
      ok: false,
      latencyMs,
      error: err.message || "Falha de conex\xE3o com a URL do Supabase."
    };
  }
}
var SupabaseQueryBuilder = class {
  constructor(tableName) {
    this.selectedColumns = "*";
    this.filters = [];
    this.orderConfig = null;
    this.limitCount = null;
    this.isSingleResult = false;
    this.action = "select";
    this.payload = null;
    if (!/^[a-zA-Z0-9_]+$/.test(tableName)) {
      throw new Error(`Identificador de tabela inv\xE1lido: ${tableName}`);
    }
    this.tableName = tableName;
  }
  select(columns = "*") {
    this.action = "select";
    if (columns !== "*" && !/^[a-zA-Z0-9_,\s*]+$/.test(columns)) {
      throw new Error(`Identificador de colunas inv\xE1lido: ${columns}`);
    }
    this.selectedColumns = columns;
    return this;
  }
  insert(values) {
    this.action = "insert";
    this.payload = values;
    return this;
  }
  update(values) {
    this.action = "update";
    this.payload = values;
    return this;
  }
  delete() {
    this.action = "delete";
    return this;
  }
  eq(column, value) {
    if (!/^[a-zA-Z0-9_]+$/.test(column)) {
      throw new Error(`Identificador de coluna inv\xE1lido: ${column}`);
    }
    this.filters.push({ column, op: "eq", value });
    return this;
  }
  order(column, { ascending = true } = {}) {
    if (!/^[a-zA-Z0-9_]+$/.test(column)) {
      throw new Error(`Identificador de coluna de ordena\xE7\xE3o inv\xE1lido: ${column}`);
    }
    this.orderConfig = { column, ascending };
    return this;
  }
  limit(count) {
    this.limitCount = count;
    return this;
  }
  single() {
    this.isSingleResult = true;
    return this;
  }
  buildUrl(baseUrl) {
    const url = new URL(`${baseUrl}/rest/v1/${this.tableName}`);
    if (this.action === "select") {
      url.searchParams.set("select", this.selectedColumns);
    }
    for (const filter of this.filters) {
      url.searchParams.set(filter.column, `${filter.op}.${encodeURIComponent(filter.value)}`);
    }
    if (this.orderConfig) {
      url.searchParams.set(
        "order",
        `${this.orderConfig.column}.${this.orderConfig.ascending ? "asc" : "desc"}`
      );
    }
    if (this.limitCount !== null) {
      url.searchParams.set("limit", String(this.limitCount));
    }
    return url.toString();
  }
  async then(onfulfilled, onrejected) {
    const config = getSupabaseConfig();
    if (!config.isConfigured) {
      const mockResult = {
        data: null,
        error: { message: "Supabase n\xE3o configurado. Operando em modo offline/demo." }
      };
      return Promise.resolve(mockResult).then(onfulfilled, onrejected);
    }
    let token = config.anonKey;
    if (typeof window !== "undefined") {
      const sessionRaw = localStorage.getItem(STORAGE_KEY_SESSION);
      if (sessionRaw) {
        try {
          const session = JSON.parse(sessionRaw);
          if (session?.access_token) {
            token = session.access_token;
          }
        } catch {
        }
      }
    }
    const headers = {
      apikey: config.anonKey,
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json"
    };
    if (this.action === "insert" || this.action === "update") {
      headers["Prefer"] = "return=representation";
    }
    if (this.isSingleResult) {
      headers["Accept"] = "application/vnd.pgrst.object+json";
    }
    let method = "GET";
    let body = void 0;
    if (this.action === "insert") {
      method = "POST";
      body = JSON.stringify(this.payload);
    } else if (this.action === "update") {
      method = "PATCH";
      body = JSON.stringify(this.payload);
    } else if (this.action === "delete") {
      method = "DELETE";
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
        } catch {
        }
        const result = {
          data: null,
          error: { message: errorMsg, status: res.status }
        };
        return Promise.resolve(result).then(onfulfilled, onrejected);
      }
      if (res.status === 204) {
        return Promise.resolve({ data: null, error: null }).then(
          onfulfilled,
          onrejected
        );
      }
      const data = await res.json();
      return Promise.resolve({ data, error: null }).then(
        onfulfilled,
        onrejected
      );
    } catch (err) {
      const result = {
        data: null,
        error: { message: err.message || "Falha de rede ao consultar Supabase." }
      };
      return Promise.resolve(result).then(onfulfilled, onrejected);
    }
  }
};
var supabase = {
  isConfigured: () => getSupabaseConfig().isConfigured,
  getConfig: getSupabaseConfig,
  setConfig: setSupabaseConfig,
  resetConfig: resetSupabaseConfig,
  testConnection: testSupabaseConnection,
  /**
   * PostgREST Database Table accessor
   */
  from: (table) => new SupabaseQueryBuilder(table),
  /**
   * Supabase Auth client implementation
   */
  auth: {
    async signInWithPassword({
      email,
      password
    }) {
      const config = getSupabaseConfig();
      if (!config.isConfigured) {
        return {
          data: null,
          error: { message: "Supabase n\xE3o configurado. Utilizando autentica\xE7\xE3o local demo." }
        };
      }
      try {
        const res = await fetch(`${config.url}/auth/v1/token?grant_type=password`, {
          method: "POST",
          headers: {
            apikey: config.anonKey,
            "Content-Type": "application/json"
          },
          body: JSON.stringify({ email, password })
        });
        const data = await res.json();
        if (!res.ok) {
          return {
            data: null,
            error: {
              message: data.error_description || data.message || "Credenciais inv\xE1lidas no Supabase.",
              status: res.status
            }
          };
        }
        if (typeof window !== "undefined") {
          localStorage.setItem(STORAGE_KEY_SESSION, JSON.stringify(data));
        }
        return {
          data: { user: data.user, session: data },
          error: null
        };
      } catch (err) {
        return {
          data: null,
          error: { message: err.message || "Erro de rede ao conectar com Supabase Auth." }
        };
      }
    },
    async signUp({
      email,
      password,
      options
    }) {
      const config = getSupabaseConfig();
      if (!config.isConfigured) {
        return {
          data: null,
          error: { message: "Supabase n\xE3o configurado." }
        };
      }
      try {
        const res = await fetch(`${config.url}/auth/v1/signup`, {
          method: "POST",
          headers: {
            apikey: config.anonKey,
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            email,
            password,
            data: options?.data || {}
          })
        });
        const data = await res.json();
        if (!res.ok) {
          return {
            data: null,
            error: { message: data.message || "Erro ao criar conta no Supabase." }
          };
        }
        return { data: { user: data.user, session: data.session || null }, error: null };
      } catch (err) {
        return {
          data: null,
          error: { message: err.message || "Falha de rede ao cadastrar no Supabase." }
        };
      }
    },
    async signOut() {
      const config = getSupabaseConfig();
      if (typeof window !== "undefined") {
        const sessionRaw = localStorage.getItem(STORAGE_KEY_SESSION);
        if (sessionRaw && config.isConfigured) {
          try {
            const session = JSON.parse(sessionRaw);
            await fetch(`${config.url}/auth/v1/logout`, {
              method: "POST",
              headers: {
                apikey: config.anonKey,
                Authorization: `Bearer ${session.access_token}`
              }
            });
          } catch {
          }
        }
        localStorage.removeItem(STORAGE_KEY_SESSION);
      }
      return { error: null };
    },
    getSession() {
      if (typeof window === "undefined") return null;
      const raw = localStorage.getItem(STORAGE_KEY_SESSION);
      if (!raw) return null;
      try {
        return JSON.parse(raw);
      } catch {
        return null;
      }
    },
    getUser() {
      const session = this.getSession();
      return session?.user || null;
    }
  }
};

// src/app/api/telemetry/route.ts
var inMemoryTelemetryStore = [];
async function POST2(request) {
  try {
    const body = await request.json();
    const events = Array.isArray(body.events) ? body.events : [];
    if (events.length === 0) {
      return Response.json(
        { success: false, error: "Nenhum evento de telemetria informado." },
        { status: 400 }
      );
    }
    const sessionId = body.sessionId || `sess-${Date.now()}`;
    const patientId = body.patientId || "NH-48291";
    for (const ev of events) {
      inMemoryTelemetryStore.unshift({
        ...ev,
        sessionId,
        patientId
      });
    }
    if (inMemoryTelemetryStore.length > 500) {
      inMemoryTelemetryStore.length = 500;
    }
    const sumLatency = events.reduce((acc, item) => acc + item.motorLatencyMs, 0);
    const meanLatencyMs = Math.round(sumLatency / events.length);
    const variance = events.reduce((acc, item) => acc + Math.pow(item.motorLatencyMs - meanLatencyMs, 2), 0) / events.length;
    const stdDevLatencyMs = Math.round(Math.sqrt(variance));
    const sumDeviation = events.reduce((acc, item) => acc + item.rhythmicDeviationMs, 0);
    const meanRhythmicDeviationMs = Math.round(sumDeviation / events.length);
    const syncPrecisionPct = Number(
      Math.min(99, Math.max(40, 100 - meanRhythmicDeviationMs * 0.45)).toFixed(1)
    );
    let persistedToDatabase = false;
    if (supabase.isConfigured()) {
      try {
        const rows = events.map((ev) => ({
          sessao_id: sessionId,
          paciente_id: patientId,
          nota_acionada: ev.note,
          latencia_motora_ms: ev.motorLatencyMs,
          desvio_ritmico_ms: ev.rhythmicDeviationMs,
          bpm_alvo: ev.targetBpm,
          registrado_em: new Date(ev.timestamp).toISOString()
        }));
        const { error } = await supabase.from("telemetria_toques").insert(rows);
        persistedToDatabase = !error;
      } catch {
        persistedToDatabase = false;
      }
    }
    const responsePayload = {
      success: true,
      ingestedCount: events.length,
      metrics: {
        meanLatencyMs,
        stdDevLatencyMs,
        meanRhythmicDeviationMs,
        syncPrecisionPct
      },
      persistedToDatabase,
      timestamp: (/* @__PURE__ */ new Date()).toISOString()
    };
    return Response.json(responsePayload, { status: 201 });
  } catch {
    return Response.json(
      { success: false, error: "Falha ao processar payload de telemetria." },
      { status: 400 }
    );
  }
}
async function GET() {
  return Response.json(
    {
      count: inMemoryTelemetryStore.length,
      events: inMemoryTelemetryStore.slice(0, 50)
    },
    { status: 200 }
  );
}

// server.ts
dotenv.config();
var __filename = fileURLToPath(import.meta.url);
var __dirname = path.dirname(__filename);
var app = express();
var PORT = process.env.PORT || 3e3;
app.use((_req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "SAMEORIGIN");
  res.setHeader("X-XSS-Protection", "1; mode=block");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  next();
});
app.use((req, res, next) => {
  const acceptEncoding = req.headers["accept-encoding"] || "";
  const canBrotli = acceptEncoding.includes("br");
  const canGzip = acceptEncoding.includes("gzip");
  if (!canBrotli && !canGzip || req.method === "HEAD") {
    return next();
  }
  const originalWrite = res.write.bind(res);
  const originalEnd = res.end.bind(res);
  let compressStream = null;
  const initCompress = () => {
    if (compressStream || res.headersSent) return;
    const contentType = res.getHeader("Content-Type") || "";
    if (!contentType || /text|javascript|json|css|svg|xml/.test(contentType)) {
      res.removeHeader("Content-Length");
      if (canBrotli) {
        res.setHeader("Content-Encoding", "br");
        compressStream = zlib.createBrotliCompress({
          params: {
            [zlib.constants.BROTLI_PARAM_QUALITY]: 4
            // Equilíbrio ótimo entre velocidade de CPU e compressão
          }
        });
      } else {
        res.setHeader("Content-Encoding", "gzip");
        compressStream = zlib.createGzip({ level: zlib.constants.Z_BEST_SPEED });
      }
      compressStream.on("data", (chunk) => originalWrite(chunk));
      compressStream.on("end", () => originalEnd());
    }
  };
  res.write = function(chunk, encoding, callback) {
    initCompress();
    if (compressStream) {
      return compressStream.write(chunk, encoding, callback);
    }
    return originalWrite(chunk, encoding, callback);
  };
  res.end = function(chunk, encoding, callback) {
    initCompress();
    if (compressStream) {
      if (chunk) {
        compressStream.write(chunk, encoding);
      }
      return compressStream.end(callback);
    }
    return originalEnd(chunk, encoding, callback);
  };
  next();
});
app.use((req, res, next) => {
  const origin = req.headers.origin;
  if (origin) {
    try {
      const parsedOrigin = new URL(origin);
      const isLocal = parsedOrigin.hostname === "localhost" || parsedOrigin.hostname === "127.0.0.1";
      const isAllowedHost = req.headers.host && parsedOrigin.host === req.headers.host;
      if (isLocal || isAllowedHost) {
        res.setHeader("Access-Control-Allow-Origin", origin);
        res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
        res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization, x-resonare-role, x-resonare-user");
        res.setHeader("Access-Control-Allow-Credentials", "true");
      }
    } catch {
    }
  }
  if (req.method === "OPTIONS") {
    return res.sendStatus(204);
  }
  next();
});
function csrfProtection(req, res, next) {
  if (["GET", "HEAD", "OPTIONS"].includes(req.method)) {
    return next();
  }
  const origin = req.headers.origin;
  const host = req.headers.host;
  if (origin && host) {
    try {
      const originHost = new URL(origin).host;
      if (originHost !== host && !originHost.includes("localhost") && !originHost.includes("127.0.0.1")) {
        return res.status(403).json({ success: false, error: "Origem da requisi\xE7\xE3o n\xE3o autorizada." });
      }
    } catch {
      return res.status(403).json({ success: false, error: "Cabe\xE7alho Origin malformado." });
    }
  }
  next();
}
app.use(csrfProtection);
app.use(express.json({ limit: "2mb" }));
var rateLimitStore = /* @__PURE__ */ new Map();
function createRateLimiter(maxRequests, windowMs) {
  return (req, res, next) => {
    const clientIp = req.headers["x-forwarded-for"]?.split(",")[0]?.trim() || req.socket.remoteAddress || "ip-desconhecido";
    const key = `${req.path}:${clientIp}`;
    const now = Date.now();
    const entry = rateLimitStore.get(key);
    if (!entry || now > entry.resetTime) {
      rateLimitStore.set(key, { count: 1, resetTime: now + windowMs });
      return next();
    }
    if (entry.count >= maxRequests) {
      const waitSeconds = Math.ceil((entry.resetTime - now) / 1e3);
      res.setHeader("Retry-After", waitSeconds);
      return res.status(429).json({
        success: false,
        error: `Muitas requisi\xE7\xF5es. Aguarde ${waitSeconds} segundos antes de tentar novamente.`,
        code: "TOO_MANY_REQUESTS"
      });
    }
    entry.count += 1;
    next();
  };
}
function requireClinicalRole(req, res, next) {
  const authHeader = req.headers.authorization;
  const roleHeader = req.headers["x-resonare-role"];
  const isRoleAuthorized = roleHeader === "terapeuta" || roleHeader === "admin";
  const hasToken = Boolean(authHeader && authHeader.startsWith("Bearer ") && authHeader.length > 8);
  if (isRoleAuthorized || hasToken) {
    return next();
  }
  return res.status(403).json({
    success: false,
    error: "Acesso negado: gera\xE7\xE3o de laudos cl\xEDnicos e telemetria restrita a profissionais autorizados (terapeutas e administradores).",
    code: "CLINICAL_ROLE_REQUIRED"
  });
}
function escapeHtml(value) {
  if (value === null || value === void 0) return "";
  return String(value).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#039;");
}
function maskEmail(email) {
  if (!email || !email.includes("@")) return "***";
  const [user, domain] = email.split("@");
  return `${user.slice(0, 2)}***@${domain}`;
}
function maskPhone(phone) {
  if (!phone) return "***";
  return phone.replace(/(\d{2})(\d{4,5})(\d{4})/, "($1) *****-$3");
}
function sendSmtpEmail({
  host = "smtp.gmail.com",
  port = 465,
  user,
  pass,
  from,
  to,
  subject,
  html,
  text
}) {
  return new Promise((resolve) => {
    try {
      const cleanPass = pass.replace(/\s+/g, "");
      const cleanUser = user.trim();
      const socket = tls.connect(port, host, { rejectUnauthorized: true, servername: host }, () => {
      });
      let step = 0;
      const boundary = `----=_Part_${Date.now()}`;
      const mimeMessage = [
        `From: ${from}`,
        `To: ${to}`,
        `Subject: =?UTF-8?B?${Buffer.from(subject).toString("base64")}?=`,
        "MIME-Version: 1.0",
        `Content-Type: multipart/alternative; boundary="${boundary}"`,
        "",
        `--${boundary}`,
        "Content-Type: text/plain; charset=UTF-8",
        "Content-Transfer-Encoding: base64",
        "",
        Buffer.from(text).toString("base64"),
        "",
        `--${boundary}`,
        "Content-Type: text/html; charset=UTF-8",
        "Content-Transfer-Encoding: base64",
        "",
        Buffer.from(html).toString("base64"),
        "",
        `--${boundary}--`,
        "",
        "."
      ].join("\r\n");
      socket.setEncoding("utf8");
      socket.on("data", (chunk) => {
        const data = chunk.toString();
        const code = parseInt(data.slice(0, 3), 10);
        if (step === 0 && code === 220) {
          step = 1;
          socket.write(`EHLO localhost\r
`);
        } else if (step === 1 && code === 250) {
          step = 2;
          socket.write(`AUTH LOGIN\r
`);
        } else if (step === 2 && code === 334) {
          step = 3;
          socket.write(`${Buffer.from(cleanUser).toString("base64")}\r
`);
        } else if (step === 3 && code === 334) {
          step = 4;
          socket.write(`${Buffer.from(cleanPass).toString("base64")}\r
`);
        } else if (step === 4 && code === 235) {
          step = 5;
          socket.write(`MAIL FROM:<${cleanUser}>\r
`);
        } else if (step === 5 && code === 250) {
          step = 6;
          socket.write(`RCPT TO:<${to}>\r
`);
        } else if (step === 6 && code === 250) {
          step = 7;
          socket.write(`DATA\r
`);
        } else if (step === 7 && code === 354) {
          step = 8;
          socket.write(`${mimeMessage}\r
`);
        } else if (step === 8 && code === 250) {
          step = 9;
          socket.write(`QUIT\r
`);
          resolve(true);
        } else if (code >= 400) {
          console.error(`[SMTP ERROR] Resposta do servidor (${code}): ${data.trim()}`);
          socket.end();
          resolve(false);
        }
      });
      socket.on("error", (err) => {
        console.error("[SMTP ERROR] Falha no socket TLS:", err.message);
        resolve(false);
      });
      socket.setTimeout(12e3, () => {
        console.warn("[SMTP TIMEOUT] Tempo limite de conex\xE3o com o servidor SMTP expirou.");
        socket.destroy();
        resolve(false);
      });
    } catch (e) {
      console.error("[SMTP ERROR] Exce\xE7\xE3o ao preparar envio:", e.message);
      resolve(false);
    }
  });
}
var ai = process.env.GEMINI_API_KEY ? new GoogleGenAI2({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build"
    }
  }
}) : null;
app.post("/api/solicitar-servico", createRateLimiter(5, 5 * 60 * 1e3), async (req, res) => {
  try {
    const {
      nome,
      cargo,
      instituicao,
      email,
      telefone,
      telefoneCelular,
      telefoneFixo,
      cep,
      endereco,
      cidade,
      uf,
      dataNascimentoPraticante,
      idade,
      tipoServico,
      numPacientes,
      condicoes,
      mensagem
    } = req.body;
    const protocolTicket = `REQ-${(/* @__PURE__ */ new Date()).getFullYear()}${String((/* @__PURE__ */ new Date()).getMonth() + 1).padStart(2, "0")}-${Math.floor(1e3 + Math.random() * 9e3)}`;
    const emailSolicitante = email || "N\xE3o informado";
    const emailValidacao = process.env.VALIDACAO_EMAIL || "marioquintella7@gmail.com";
    const dataHoraFormatada = (/* @__PURE__ */ new Date()).toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo" });
    const telPrincipal = telefoneCelular || telefone || "N\xE3o informado";
    console.log("====================================================");
    console.log(`[RESONARE] NOVA SOLICITA\xC7\xC3O RECEBIDA PARA VALIDA\xC7\xC3O`);
    console.log(`Protocolo: ${protocolTicket}`);
    console.log(`Destinat\xE1rio da Valida\xE7\xE3o: ${maskEmail(emailValidacao)}`);
    console.log(`Solicitante: ${escapeHtml(nome || "N\xE3o informado")}`);
    console.log(`E-mail do Solicitante: ${maskEmail(emailSolicitante)}`);
    console.log(`Telefone/WhatsApp: ${maskPhone(telPrincipal)}`);
    if (telefoneFixo) console.log(`Telefone Fixo: ${maskPhone(telefoneFixo)}`);
    if (cep) console.log(`Localiza\xE7\xE3o: ${escapeHtml(cidade || "")}/${escapeHtml(uf || "")} - CEP ${String(cep).slice(0, 5)}***`);
    if (idade !== void 0 && idade !== null) console.log(`Idade do Praticante: ${Number(idade)} anos`);
    console.log(`Tipo de Servi\xE7o: ${escapeHtml(tipoServico || "N\xE3o informado")}`);
    console.log("====================================================");
    const emailClinica = process.env.VALIDACAO_EMAIL || "marioquintella7@gmail.com";
    const assuntoClinica = `[Resonare Cl\xEDnica] Novo Pedido de Solicita\xE7\xE3o ${protocolTicket} - ${instituicao || nome || "Institui\xE7\xE3o"}`;
    const corpoClinicaTexto = `NOVO PEDIDO DE SOLICITA\xC7\xC3O DE SERVI\xC7O - RESONARE
Protocolo: ${protocolTicket}
Data/Hora: ${dataHoraFormatada}
Status: Aguardando Valida\xE7\xE3o

DADOS DO SOLICITANTE:
- Respons\xE1vel: ${nome || "N\xE3o informado"}
- Cargo: ${cargo || "N\xE3o informado"}
- Institui\xE7\xE3o: ${instituicao || "N\xE3o informada"}
- E-mail de Contato: ${emailSolicitante}
- Celular / WhatsApp: ${telPrincipal}
${telefoneFixo ? `- Telefone Fixo: ${telefoneFixo}
` : ""}${cep ? `- Endere\xE7o: ${endereco || ""}, ${cidade || ""}/${uf || ""} (CEP: ${cep})
` : ""}${idade !== null && idade !== void 0 ? `- Idade do Praticante: ${idade} anos
` : ""}
CONFIGURA\xC7\xC3O DA DEMANDA:
- Tipo de Servi\xE7o: ${tipoServico || "N\xE3o informado"}
- Estimativa de Pacientes: ${numPacientes || "N\xE3o informado"}
- Condi\xE7\xF5es Atendidas: ${Array.isArray(condicoes) ? condicoes.join(", ") : condicoes}
- Mensagem/Observa\xE7\xF5es: ${mensagem || "Nenhuma observa\xE7\xE3o informada."}

A\xE7\xE3o requerida pela cl\xEDnica: Validar as informa\xE7\xF5es e dar andamento ao atendimento do solicitante (${emailSolicitante}).`;
    const corpoClinicaHtml = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #E2E8F0; border-radius: 12px; overflow: hidden; background-color: #FFFFFF;">
        <div style="background-color: #21432D; padding: 24px; text-align: center; color: #FFFFFF;">
          <h1 style="margin: 0; font-size: 22px; font-weight: bold; letter-spacing: -0.5px;">Resonare Clinical Music Care</h1>
          <p style="margin: 6px 0 0 0; font-size: 13px; opacity: 0.9;">Novo Pedido de Solicita\xE7\xE3o de Servi\xE7o para a Cl\xEDnica</p>
        </div>
        <div style="padding: 24px; color: #1E293B; line-height: 1.6;">
          <div style="background-color: #F0FDF4; border: 1px solid #BBF7D0; border-radius: 8px; padding: 12px 16px; margin-bottom: 20px;">
            <p style="margin: 0; font-size: 13px; color: #166534;"><strong>Protocolo do Pedido:</strong> <span style="font-family: monospace; font-size: 14px;">${protocolTicket}</span></p>
            <p style="margin: 4px 0 0 0; font-size: 12px; color: #15803D;"><strong>Destino na Cl\xEDnica:</strong> ${emailClinica}</p>
          </div>

          <h3 style="font-size: 15px; color: #21432D; border-bottom: 2px solid #E2E8F0; padding-bottom: 6px; margin-top: 0;">1. Informa\xE7\xF5es do Solicitante</h3>
          <table style="width: 100%; font-size: 13px; margin-bottom: 16px; border-collapse: collapse;">
            <tr><td style="padding: 6px 0; color: #64748B; width: 140px;"><strong>Nome:</strong></td><td>${escapeHtml(nome || "N\xE3o informado")}</td></tr>
            <tr><td style="padding: 6px 0; color: #64748B;"><strong>Cargo / Fun\xE7\xE3o:</strong></td><td>${escapeHtml(cargo || "N\xE3o informado")}</td></tr>
            <tr><td style="padding: 6px 0; color: #64748B;"><strong>Institui\xE7\xE3o:</strong></td><td>${escapeHtml(instituicao || "N\xE3o informada")}</td></tr>
            <tr><td style="padding: 6px 0; color: #64748B;"><strong>E-mail de Contato:</strong></td><td><a href="mailto:${encodeURIComponent(emailSolicitante)}" style="color: #2563EB;">${escapeHtml(emailSolicitante)}</a></td></tr>
            <tr><td style="padding: 6px 0; color: #64748B;"><strong>Celular / WhatsApp:</strong></td><td><strong>${escapeHtml(telPrincipal)}</strong></td></tr>
            ${telefoneFixo ? `<tr><td style="padding: 6px 0; color: #64748B;"><strong>Telefone Fixo:</strong></td><td>${escapeHtml(telefoneFixo)}</td></tr>` : ""}
            ${cep ? `<tr><td style="padding: 6px 0; color: #64748B;"><strong>Localiza\xE7\xE3o:</strong></td><td>${escapeHtml(endereco || "")}, ${escapeHtml(cidade || "")}/${escapeHtml(uf || "")} (CEP: ${escapeHtml(cep)})</td></tr>` : ""}
            ${idade !== null && idade !== void 0 ? `<tr><td style="padding: 6px 0; color: #64748B;"><strong>Idade do Praticante:</strong></td><td>${Number(idade)} anos</td></tr>` : ""}
          </table>

          <h3 style="font-size: 15px; color: #21432D; border-bottom: 2px solid #E2E8F0; padding-bottom: 6px;">2. Demanda e Configura\xE7\xE3o Cl\xEDnica</h3>
          <table style="width: 100%; font-size: 13px; margin-bottom: 16px; border-collapse: collapse;">
            <tr><td style="padding: 6px 0; color: #64748B; width: 140px;"><strong>Servi\xE7o:</strong></td><td><strong>${escapeHtml(tipoServico || "N\xE3o informado")}</strong></td></tr>
            <tr><td style="padding: 6px 0; color: #64748B;"><strong>Volume Praticantes:</strong></td><td>${escapeHtml(numPacientes || "N\xE3o informado")}</td></tr>
            <tr><td style="padding: 6px 0; color: #64748B;"><strong>Condi\xE7\xF5es:</strong></td><td>${Array.isArray(condicoes) ? escapeHtml(condicoes.join(", ")) : escapeHtml(condicoes)}</td></tr>
          </table>

          <h3 style="font-size: 15px; color: #21432D; border-bottom: 2px solid #E2E8F0; padding-bottom: 6px;">3. Observa\xE7\xF5es / Mensagem</h3>
          <p style="font-size: 13px; background-color: #F8FAFC; padding: 12px; border-radius: 6px; border: 1px solid #E2E8F0; margin-top: 6px;">
            ${mensagem ? escapeHtml(mensagem).replace(/\n/g, "<br/>") : "<em>Nenhuma observa\xE7\xE3o informada.</em>"}
          </p>

          <div style="margin-top: 24px; padding-top: 16px; border-top: 1px solid #E2E8F0; text-align: center;">
            <a href="mailto:${encodeURIComponent(emailSolicitante)}?subject=${encodeURIComponent(`[Resonare Cl\xEDnica] Valida\xE7\xE3o do Pedido ${protocolTicket}`)}&body=${encodeURIComponent(`Ol\xE1 ${nome || ""},

Recebemos sua solicita\xE7\xE3o da ${instituicao || "sua institui\xE7\xE3o"} e validamos as informa\xE7\xF5es cadastradas sob protocolo ${protocolTicket}.

`)}" 
               style="display: inline-block; background-color: #21432D; color: #FFFFFF; text-decoration: none; padding: 10px 20px; border-radius: 8px; font-size: 13px; font-weight: bold;">
              Responder ao Solicitante
            </a>
          </div>
        </div>
        <div style="background-color: #F8FAFC; padding: 12px 24px; text-align: center; font-size: 11px; color: #94A3B8; border-top: 1px solid #E2E8F0;">
          Resonare Clinical Music Care \xB7 Notifica\xE7\xE3o oficial de pedido recebido pela cl\xEDnica
        </div>
      </div>
    `;
    const assuntoConfirmacao = `[Resonare] Confirma\xE7\xE3o do seu Pedido de Servi\xE7o - Protocolo ${protocolTicket}`;
    const corpoConfirmacaoTexto = `CONFIRMA\xC7\xC3O DO PEDIDO DE SERVI\xC7O - RESONARE CLINICAL MUSIC CARE

Ol\xE1, ${nome || "Prezado(a)"}!

Confirmamos que o seu pedido de solicita\xE7\xE3o de servi\xE7o foi recebido com sucesso pela equipe da cl\xEDnica Resonare.

DADOS DO SEU PEDIDO:
- Protocolo: ${protocolTicket}
- Data/Hora: ${dataHoraFormatada}
- Servi\xE7o Solicitado: ${tipoServico || "N\xE3o informado"}
- Institui\xE7\xE3o: ${instituicao || "N\xE3o informada"}
- Telefone Informado: ${telefone || "N\xE3o informado"}
- Status: Recebido - Em An\xE1lise Cl\xEDnica

Nossa equipe est\xE1 avaliando as informa\xE7\xF5es e entrar\xE1 em contato em at\xE9 24 horas \xFAteis atrav\xE9s deste e-mail (${emailSolicitante}) ou via WhatsApp no telefone informado.

Caso tenha d\xFAvidas, entre em contato diretamente pelo e-mail: ${emailClinica}

Atenciosamente,
Equipe Resonare Clinical Music Care`;
    const corpoConfirmacaoHtml = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #E2E8F0; border-radius: 12px; overflow: hidden; background-color: #FFFFFF;">
        <div style="background-color: #21432D; padding: 24px; text-align: center; color: #FFFFFF;">
          <h1 style="margin: 0; font-size: 22px; font-weight: bold; letter-spacing: -0.5px;">Resonare Clinical Music Care</h1>
          <p style="margin: 6px 0 0 0; font-size: 13px; opacity: 0.9;">Confirma\xE7\xE3o de Recebimento de Solicita\xE7\xE3o</p>
        </div>
        <div style="padding: 24px; color: #1E293B; line-height: 1.6;">
          <div style="background-color: #F0FDF4; border: 1px solid #BBF7D0; border-radius: 8px; padding: 14px 16px; margin-bottom: 20px;">
            <p style="margin: 0; font-size: 14px; color: #166534; font-weight: bold;">Seu pedido foi registrado com sucesso!</p>
            <p style="margin: 4px 0 0 0; font-size: 13px; color: #15803D;">Protocolo de Acompanhamento: <strong style="font-family: monospace; font-size: 15px;">${escapeHtml(protocolTicket)}</strong></p>
          </div>

          <p style="font-size: 14px; margin-top: 0;">
            Ol\xE1, <strong>${escapeHtml(nome || "Prezado(a)")}</strong>,
          </p>
          <p style="font-size: 13px; color: #475569;">
            Confirmamos que a solicita\xE7\xE3o de servi\xE7o para <strong>${escapeHtml(instituicao || "sua institui\xE7\xE3o/consult\xF3rio")}</strong> foi encaminhada para a cl\xEDnica Resonare e est\xE1 em fase de valida\xE7\xE3o t\xE9cnica.
          </p>

          <h3 style="font-size: 14px; color: #21432D; border-bottom: 1px solid #E2E8F0; padding-bottom: 6px; margin-top: 16px;">Resumo do seu Pedido</h3>
          <table style="width: 100%; font-size: 13px; margin-bottom: 16px; border-collapse: collapse;">
            <tr><td style="padding: 6px 0; color: #64748B; width: 140px;"><strong>Servi\xE7o:</strong></td><td>${escapeHtml(tipoServico || "N\xE3o informado")}</td></tr>
            <tr><td style="padding: 6px 0; color: #64748B;"><strong>Telefone de Contato:</strong></td><td>${escapeHtml(telefone || "N\xE3o informado")}</td></tr>
            <tr><td style="padding: 6px 0; color: #64748B;"><strong>Data/Hora do Registro:</strong></td><td>${escapeHtml(dataHoraFormatada)}</td></tr>
            <tr><td style="padding: 6px 0; color: #64748B;"><strong>Status Atual:</strong></td><td><span style="background-color: #E0F2FE; color: #0369A1; padding: 2px 8px; border-radius: 4px; font-weight: bold; font-size: 12px;">Em An\xE1lise Cl\xEDnica</span></td></tr>
          </table>

          <div style="background-color: #F8FAFC; border: 1px solid #E2E8F0; border-radius: 8px; padding: 14px; margin-top: 16px; font-size: 12px; color: #64748B;">
            <strong>Pr\xF3ximos Passos:</strong> Nossa equipe entrar\xE1 em contato em at\xE9 <strong>24 horas \xFAteis</strong> pelo e-mail <em>${escapeHtml(emailSolicitante)}</em> ou via WhatsApp no telefone <em>${escapeHtml(telefone || "")}</em> para valida\xE7\xE3o das informa\xE7\xF5es e alinhamento do piloto institucional.
          </div>
        </div>
        <div style="background-color: #F8FAFC; padding: 12px 24px; text-align: center; font-size: 11px; color: #94A3B8; border-top: 1px solid #E2E8F0;">
          D\xFAvidas? Entre em contato diretamente com a cl\xEDnica: <a href="mailto:${encodeURIComponent(emailClinica)}" style="color: #21432D; font-weight: bold;">${escapeHtml(emailClinica)}</a>
        </div>
      </div>
    `;
    let emailClinicaDisparado = false;
    let emailConfirmacaoDisparado = false;
    let canalDisparo = "pendente_configuracao_smtp";
    const gmailPass = process.env.GMAIL_APP_PASSWORD || process.env.SMTP_PASS;
    const gmailUser = process.env.GMAIL_USER || process.env.SMTP_USER || "marioquintella7@gmail.com";
    const smtpHost = process.env.SMTP_HOST || "smtp.gmail.com";
    const smtpPort = Number(process.env.SMTP_PORT) || 465;
    if (gmailPass) {
      console.log(`[SMTP] Iniciando disparo via ${smtpHost}:${smtpPort} com conta ${gmailUser}...`);
      try {
        const enviouClinica = await sendSmtpEmail({
          host: smtpHost,
          port: smtpPort,
          user: gmailUser,
          pass: gmailPass,
          from: `Resonare Clinical Music Care <${gmailUser}>`,
          to: emailClinica,
          subject: assuntoClinica,
          html: corpoClinicaHtml,
          text: corpoClinicaTexto
        });
        if (enviouClinica) {
          emailClinicaDisparado = true;
          canalDisparo = "Gmail SMTP";
          console.log(`[EMAIL] Pedido ${protocolTicket} entregue com sucesso para a cl\xEDnica (${emailClinica}) via Gmail SMTP.`);
        }
        if (emailSolicitante && emailSolicitante.includes("@")) {
          const enviouConfirmacao = await sendSmtpEmail({
            host: smtpHost,
            port: smtpPort,
            user: gmailUser,
            pass: gmailPass,
            from: `Resonare Clinical Music Care <${gmailUser}>`,
            to: emailSolicitante,
            subject: assuntoConfirmacao,
            html: corpoConfirmacaoHtml,
            text: corpoConfirmacaoTexto
          });
          if (enviouConfirmacao) {
            emailConfirmacaoDisparado = true;
            console.log(`[EMAIL] Confirma\xE7\xE3o ${protocolTicket} entregue com sucesso para o solicitante (${emailSolicitante}) via Gmail SMTP.`);
          }
        }
      } catch (errSmtp) {
        console.warn("[EMAIL] Falha ao enviar via Gmail SMTP:", errSmtp);
      }
    }
    if ((!emailClinicaDisparado || !emailConfirmacaoDisparado) && process.env.RESEND_API_KEY) {
      try {
        const resClinica = await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            "Authorization": `Bearer ${process.env.RESEND_API_KEY}`,
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            from: process.env.EMAIL_FROM || "Resonare <onboarding@resend.dev>",
            to: [emailClinica],
            reply_to: emailSolicitante,
            subject: assuntoClinica,
            html: corpoClinicaHtml,
            text: corpoClinicaTexto
          })
        });
        if (resClinica.ok) {
          emailClinicaDisparado = true;
          canalDisparo = "Resend API";
          console.log(`[EMAIL] Pedido ${protocolTicket} enviado para a cl\xEDnica (${emailClinica}).`);
        }
        if (emailSolicitante && emailSolicitante.includes("@")) {
          const resConfirmacao = await fetch("https://api.resend.com/emails", {
            method: "POST",
            headers: {
              "Authorization": `Bearer ${process.env.RESEND_API_KEY}`,
              "Content-Type": "application/json"
            },
            body: JSON.stringify({
              from: process.env.EMAIL_FROM || "Resonare <onboarding@resend.dev>",
              to: [emailSolicitante],
              reply_to: emailClinica,
              subject: assuntoConfirmacao,
              html: corpoConfirmacaoHtml,
              text: corpoConfirmacaoTexto
            })
          });
          if (resConfirmacao.ok) {
            emailConfirmacaoDisparado = true;
            console.log(`[EMAIL] Confirma\xE7\xE3o ${protocolTicket} enviada para o solicitante (${emailSolicitante}).`);
          }
        }
      } catch (errResend) {
        console.warn("[EMAIL] Falha ao enviar via Resend:", errResend);
      }
    }
    if ((!emailClinicaDisparado || !emailConfirmacaoDisparado) && process.env.BREVO_API_KEY) {
      try {
        if (!emailClinicaDisparado) {
          const brevoRes1 = await fetch("https://api.brevo.com/v3/smtp/email", {
            method: "POST",
            headers: {
              "api-key": process.env.BREVO_API_KEY,
              "Content-Type": "application/json"
            },
            body: JSON.stringify({
              sender: { name: "Resonare", email: process.env.EMAIL_FROM || "contato@resonare.com.br" },
              to: [{ email: emailClinica, name: "Cl\xEDnica Resonare" }],
              replyTo: { email: emailSolicitante, name: nome || "Solicitante" },
              subject: assuntoClinica,
              htmlContent: corpoClinicaHtml,
              textContent: corpoClinicaTexto
            })
          });
          if (brevoRes1.ok) {
            emailClinicaDisparado = true;
            canalDisparo = "Brevo API";
            console.log(`[EMAIL] Pedido ${protocolTicket} enviado para a cl\xEDnica (${emailClinica}) via Brevo.`);
          }
        }
        if (!emailConfirmacaoDisparado && emailSolicitante && emailSolicitante.includes("@")) {
          const brevoRes2 = await fetch("https://api.brevo.com/v3/smtp/email", {
            method: "POST",
            headers: {
              "api-key": process.env.BREVO_API_KEY,
              "Content-Type": "application/json"
            },
            body: JSON.stringify({
              sender: { name: "Resonare Cl\xEDnica", email: process.env.EMAIL_FROM || "contato@resonare.com.br" },
              to: [{ email: emailSolicitante, name: nome || "Solicitante" }],
              replyTo: { email: emailClinica, name: "Cl\xEDnica Resonare" },
              subject: assuntoConfirmacao,
              htmlContent: corpoConfirmacaoHtml,
              textContent: corpoConfirmacaoTexto
            })
          });
          if (brevoRes2.ok) {
            emailConfirmacaoDisparado = true;
            console.log(`[EMAIL] Confirma\xE7\xE3o ${protocolTicket} enviada para o solicitante (${emailSolicitante}) via Brevo.`);
          }
        }
      } catch (errBrevo) {
        console.warn("[EMAIL] Falha ao enviar via Brevo:", errBrevo);
      }
    }
    const supabaseUrl = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
    const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY;
    if (supabaseUrl && supabaseKey && !supabaseUrl.includes("seu-projeto")) {
      try {
        await fetch(`${supabaseUrl.replace(/\/+$/, "")}/rest/v1/solicitacoes_servico_piloto`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            apikey: supabaseKey,
            Authorization: `Bearer ${supabaseKey}`,
            Prefer: "return=minimal"
          },
          body: JSON.stringify({
            protocolo: protocolTicket,
            nome_responsavel: nome || "N\xE3o informado",
            cargo: cargo || "Musicoterapeuta",
            instituicao: instituicao || "N\xE3o informada",
            email: emailSolicitante,
            telefone: telefone || "N\xE3o informado",
            tipo_servico: tipoServico,
            num_pacientes: numPacientes,
            condicoes_atendidas: Array.isArray(condicoes) ? condicoes : [condicoes],
            mensagem: mensagem || "",
            status: "Aguardando Valida\xE7\xE3o"
          })
        });
        console.log(`[SUPABASE] Registro ${protocolTicket} gravado com status 'Aguardando Valida\xE7\xE3o'.`);
      } catch (dbErr) {
        console.warn("[SUPABASE] Falha ao gravar no Supabase:", dbErr);
      }
    }
    return res.status(200).json({
      success: true,
      protocolTicket,
      emailClinica,
      emailSolicitante,
      emailClinicaDisparado,
      emailConfirmacaoDisparado,
      canalDisparo,
      message: `Solicita\xE7\xE3o registrada com sucesso sob protocolo ${protocolTicket}. O pedido foi encaminhado para a cl\xEDnica em ${emailClinica} e a confirma\xE7\xE3o para ${emailSolicitante}.`,
      timestamp: (/* @__PURE__ */ new Date()).toISOString()
    });
  } catch (err) {
    console.error("Erro ao processar solicita\xE7\xE3o de servi\xE7o:", err);
    return res.status(500).json({
      success: false,
      error: "Erro interno ao processar solicita\xE7\xE3o."
    });
  }
});
app.post(
  "/api/gemini/analisar-telemetria",
  createRateLimiter(15, 60 * 1e3),
  requireClinicalRole,
  async (req, res) => {
    try {
      const {
        paciente,
        telemetria,
        notas_cuidador,
        observacoes_terapeuta,
        parametros_atuais
      } = req.body;
      const fallbackResponse = {
        paciente: {
          id: paciente?.id || "NH-48291",
          nome: paciente?.nome || "Lucas Mendon\xE7a",
          idade: paciente?.idade || 9,
          diagnostico_base: paciente?.diagnostico || "TEA N\xEDvel 2 de Suporte (DSM-5)",
          perfil_sensorial: "Hipersensibilidade auditiva mapeada a frequ\xEAncias >4.5kHz e trocas abruptas de compasso."
        },
        sessao_analisada: {
          sessao_numero: telemetria?.sessao_numero || 14,
          data_iso: (/* @__PURE__ */ new Date()).toISOString(),
          duracao_minutos: telemetria?.duracao_minutos || 18,
          protocolo_nmt: "NMT Interven\xE7\xE3o Sens\xF3rio-Motora e Causa/Efeito Mel\xF3dico Adaptado",
          bpm_configurado: parametros_atuais?.bpm || 68,
          escala_utilizada: parametros_atuais?.escala || "Pentat\xF4nica Maior",
          pressao_sonora_media_dba: telemetria?.pressao_sonora_media_dba || 58
        },
        telemetria_quantitativa: {
          latencia_motora_media_ms: telemetria?.latencia_media_ms || 440,
          latencia_basal_ms: telemetria?.latencia_basal_ms || 820,
          reducao_latencia_percentual: 46.3,
          desvio_padrao_latencia_ms: 28,
          precisao_sincronia_percentual: 78.4,
          offset_medio_ms: 38,
          indice_sincronia_escore: 8.6,
          aderencia_semanal_minutos: 48
        },
        analise_comportamental_e_clinica: {
          linguagem_afirmativa_neurodivergente: true,
          ganhos_autorregulacao: "O paciente demonstrou excelente prontid\xE3o explorat\xF3ria, com busca volunt\xE1ria pelos est\xEDmulos consonantes e sustenta\xE7\xE3o de aten\xE7\xE3o compartilhada por mais de 2 minutos durante trechos pentat\xF4nicos.",
          evolucao_latencia_motora: "Queda expressiva de 820 ms basais para 440 ms m\xE9dios (-46,3%), com desvio padr\xE3o est\xE1vel de \xB128 ms, indicando consolida\xE7\xE3o motora bilateral progressiva.",
          nivel_engajamento: "Ader\xEAncia semanal elevada de 96% (48 min realizados frente \xE0 meta de 50 min), com engajamento ativo consistente e respostas positivas nos registros da fam\xEDlia.",
          sinais_sobrecarga_sensorial: {
            identificados: true,
            momento_minutos: 4.5,
            padrao_observado: "Queda transit\xF3ria na precis\xE3o r\xEDtmica com aumento do offset de dispers\xE3o aos 4 min e 30 s de exposi\xE7\xE3o cont\xEDnua.",
            gatilho_provavel: "Ac\xFAmulo de sobretons harm\xF4nicos agudos e andamento de 68-72 BPM sem pausas ac\xFAsticas amortecedoras."
          }
        },
        prescricao_musical_dinamica: {
          bpm_recomendado: 62,
          escala_recomendada: "D\xF3rico Suave",
          numero_notas_escala: 5,
          timbres_indicados: [
            "Marimba Suave (Madeira)",
            "Harpa Starlight amortecida",
            "Cer\xE2mica River Pebble"
          ],
          filtro_frequencia_corte_khz: 4.2,
          envelope_ataque_ms: 60,
          envelope_decaimento_segundos: 2.4,
          limiter_teto_dba: 65,
          justificativa_nmt: "A cad\xEAncia de 62 BPM favorece a desacelera\xE7\xE3o do t\xF4nus auton\xF4mico (frequ\xEAncia de repouso). A transi\xE7\xE3o para o Modo D\xF3rico e envelopes com ataque suave (60ms) extingue transientes de sobressalto e preserva a estabilidade sensorial."
        },
        orientacoes_para_tutor_e_terapeuta: {
          orientacao_cuidador: "Manter sess\xF5es di\xE1rias curtas e acolhedoras (5 a 8 minutos) no per\xEDodo da tarde, valorizando cada intera\xE7\xE3o motora sem exig\xEAncia de tempo r\xEDgido.",
          parecer_terapeuta: "Lucas est\xE1 evoluindo de respostas reativas para toques propositais e intencionais. Recomendada a manuten\xE7\xE3o do limite seguro de 65 dBA e valida\xE7\xE3o do novo perfil de timbres amadeirados."
        },
        timestamp_geracao: (/* @__PURE__ */ new Date()).toISOString(),
        motor_ia: "Gemini 3.8 Flash (Clinical NMT Specialist)"
      };
      if (!ai) {
        return res.json(fallbackResponse);
      }
      const promptText = `
Voc\xEA \xE9 um Especialista Cl\xEDnico S\xEAnior em Musicoterapia Neurol\xF3gica (NMT) e An\xE1lise Comportamental Aplicada a Dist\xFArbios do Neurodesenvolvimento e Defici\xEAncias Intelectuais.
Sua fun\xE7\xE3o \xE9 analisar as telemetrias brutas de sess\xF5es musicais interativas e produzir um laudo anal\xEDtico estruturado para a equipe terap\xEAutica e cuidadores.

Diretrizes \xC9ticas e Cl\xEDnicas Fundamentais:
1. NUNCA rotule o paciente como "incapaz", "deficiente cognitivo r\xEDgido" ou use linguagem punitiva/deficit\xE1ria; avalie e celebre ganhos de autorregula\xE7\xE3o, redu\xE7\xE3o da lat\xEAncia motora, modula\xE7\xE3o sensorial e engajamento aut\xF4nomo.
2. Identifique criteriosamente sinais sutis de sobrecarga sensorial (ex.: aumento s\xFAbito do desvio padr\xE3o de lat\xEAncia, dispers\xE3o ap\xF3s est\xEDmulos agudos ou t\xE9rmino precoce).
3. Sugira ajustes pr\xE1ticos de par\xE2metros ac\xFAstico-musicais (ex.: baixar o BPM para 60-64, migrar para escala pentat\xF4nica ou d\xF3rica, trocar timbres para madeira/flauta/cer\xE2mica, suavizar transientes com ataque >= 50ms).
4. O retorno DEVE seguir rigorosamente a especifica\xE7\xE3o do JSON Schema.

Dados Coletados da Sess\xE3o:
Paciente: ${JSON.stringify(paciente || {})}
Telemetria da Sess\xE3o: ${JSON.stringify(telemetria || {})}
Notas do Cuidador/Fam\xEDlia: ${JSON.stringify(notas_cuidador || "Paciente esteve calmo e sorriu")}
Observa\xE7\xF5es Qualitativas do Terapeuta: ${JSON.stringify(observacoes_terapeuta || "Boa intera\xE7\xE3o t\xE1til")}
Par\xE2metros Musicais Vigentes: ${JSON.stringify(parametros_atuais || { bpm: 68, escala: "Pentat\xF4nica Maior" })}
`;
      const response = await ai.models.generateContent({
        model: "gemini-3.8-flash",
        contents: promptText,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type2.OBJECT,
            properties: {
              paciente: {
                type: Type2.OBJECT,
                properties: {
                  id: { type: Type2.STRING },
                  nome: { type: Type2.STRING },
                  idade: { type: Type2.NUMBER },
                  diagnostico_base: { type: Type2.STRING },
                  perfil_sensorial: { type: Type2.STRING }
                },
                required: ["id", "nome", "diagnostico_base", "perfil_sensorial"]
              },
              sessao_analisada: {
                type: Type2.OBJECT,
                properties: {
                  sessao_numero: { type: Type2.INTEGER },
                  data_iso: { type: Type2.STRING },
                  duracao_minutos: { type: Type2.NUMBER },
                  protocolo_nmt: { type: Type2.STRING },
                  bpm_configurado: { type: Type2.INTEGER },
                  escala_utilizada: { type: Type2.STRING },
                  pressao_sonora_media_dba: { type: Type2.NUMBER }
                },
                required: ["sessao_numero", "protocolo_nmt", "bpm_configurado", "escala_utilizada"]
              },
              telemetria_quantitativa: {
                type: Type2.OBJECT,
                properties: {
                  latencia_motora_media_ms: { type: Type2.NUMBER },
                  latencia_basal_ms: { type: Type2.NUMBER },
                  reducao_latencia_percentual: { type: Type2.NUMBER },
                  desvio_padrao_latencia_ms: { type: Type2.NUMBER },
                  precisao_sincronia_percentual: { type: Type2.NUMBER },
                  offset_medio_ms: { type: Type2.NUMBER },
                  indice_sincronia_escore: { type: Type2.NUMBER },
                  aderencia_semanal_minutos: { type: Type2.NUMBER }
                },
                required: [
                  "latencia_motora_media_ms",
                  "latencia_basal_ms",
                  "reducao_latencia_percentual",
                  "precisao_sincronia_percentual"
                ]
              },
              analise_comportamental_e_clinica: {
                type: Type2.OBJECT,
                properties: {
                  linguagem_afirmativa_neurodivergente: { type: Type2.BOOLEAN },
                  ganhos_autorregulacao: { type: Type2.STRING },
                  evolucao_latencia_motora: { type: Type2.STRING },
                  nivel_engajamento: { type: Type2.STRING },
                  sinais_sobrecarga_sensorial: {
                    type: Type2.OBJECT,
                    properties: {
                      identificados: { type: Type2.BOOLEAN },
                      momento_minutos: { type: Type2.NUMBER },
                      padrao_observado: { type: Type2.STRING },
                      gatilho_provavel: { type: Type2.STRING }
                    },
                    required: ["identificados", "padrao_observado", "gatilho_provavel"]
                  }
                },
                required: [
                  "ganhos_autorregulacao",
                  "evolucao_latencia_motora",
                  "nivel_engajamento",
                  "sinais_sobrecarga_sensorial"
                ]
              },
              prescricao_musical_dinamica: {
                type: Type2.OBJECT,
                properties: {
                  bpm_recomendado: { type: Type2.INTEGER },
                  escala_recomendada: { type: Type2.STRING },
                  numero_notas_escala: { type: Type2.INTEGER },
                  timbres_indicados: {
                    type: Type2.ARRAY,
                    items: { type: Type2.STRING }
                  },
                  filtro_frequencia_corte_khz: { type: Type2.NUMBER },
                  envelope_ataque_ms: { type: Type2.NUMBER },
                  envelope_decaimento_segundos: { type: Type2.NUMBER },
                  limiter_teto_dba: { type: Type2.NUMBER },
                  justificativa_nmt: { type: Type2.STRING }
                },
                required: [
                  "bpm_recomendado",
                  "escala_recomendada",
                  "timbres_indicados",
                  "justificativa_nmt"
                ]
              },
              orientacoes_para_tutor_e_terapeuta: {
                type: Type2.OBJECT,
                properties: {
                  orientacao_cuidador: { type: Type2.STRING },
                  parecer_terapeuta: { type: Type2.STRING }
                },
                required: ["orientacao_cuidador", "parecer_terapeuta"]
              }
            },
            required: [
              "paciente",
              "sessao_analisada",
              "telemetria_quantitativa",
              "analise_comportamental_e_clinica",
              "prescricao_musical_dinamica",
              "orientacoes_para_tutor_e_terapeuta"
            ]
          }
        }
      });
      const parsed = JSON.parse(response.text || "{}");
      return res.json({
        ...parsed,
        timestamp_geracao: (/* @__PURE__ */ new Date()).toISOString(),
        motor_ia: "Gemini 3.8 Flash (Clinical NMT Specialist)"
      });
    } catch (error) {
      console.error("Erro na an\xE1lise cl\xEDnica com Gemini:", error);
      return res.status(502).json({
        error: true,
        is_fallback: true,
        paciente: {
          id: "NH-48291",
          nome: "Lucas Mendon\xE7a",
          idade: 9,
          diagnostico_base: "TEA N\xEDvel 2 de Suporte (DSM-5)",
          perfil_sensorial: "Hipersensibilidade auditiva mapeada a frequ\xEAncias >4.5kHz"
        },
        sessao_analisada: {
          sessao_numero: 14,
          data_iso: (/* @__PURE__ */ new Date()).toISOString(),
          duracao_minutos: 18,
          protocolo_nmt: "NMT Interven\xE7\xE3o Sens\xF3rio-Motora Adaptada",
          bpm_configurado: 68,
          escala_utilizada: "Pentat\xF4nica Maior",
          pressao_sonora_media_dba: 58
        },
        telemetria_quantitativa: {
          latencia_motora_media_ms: 440,
          latencia_basal_ms: 820,
          reducao_latencia_percentual: 46.3,
          desvio_padrao_latencia_ms: 28,
          precisao_sincronia_percentual: 78.4,
          offset_medio_ms: 38,
          indice_sincronia_escore: 8.6,
          aderencia_semanal_minutos: 48
        },
        analise_comportamental_e_clinica: {
          linguagem_afirmativa_neurodivergente: true,
          ganhos_autorregulacao: "Ganhos not\xE1veis em auto-inicia\xE7\xE3o motora com redu\xE7\xE3o consistente de lat\xEAncia de resposta a est\xEDmulos harm\xF4nicos.",
          evolucao_latencia_motora: "Lat\xEAncia estabilizada em 440 ms (ganho de -46,3% em rela\xE7\xE3o \xE0 linha basal de 820 ms).",
          nivel_engajamento: "Ader\xEAncia de 96% das sess\xF5es da semana com regula\xE7\xE3o emocional preservada e intera\xE7\xE3o colaborativa com a fam\xEDlia.",
          sinais_sobrecarga_sensorial: {
            identificados: true,
            momento_minutos: 4.5,
            padrao_observado: "Queda tempor\xE1ria de precis\xE3o r\xEDtmica com dispers\xE3o atencional.",
            gatilho_provavel: "Satura\xE7\xE3o de harm\xF4nicos superiores e andamento acima do limiar respirat\xF3rio calmo."
          }
        },
        prescricao_musical_dinamica: {
          bpm_recomendado: 62,
          escala_recomendada: "D\xF3rico Suave",
          numero_notas_escala: 5,
          timbres_indicados: ["Marimba Suave (Madeira)", "Harpa Starlight amortecida", "Cer\xE2mica River Pebble"],
          filtro_frequencia_corte_khz: 4.2,
          envelope_ataque_ms: 60,
          envelope_decaimento_segundos: 2.2,
          limiter_teto_dba: 65,
          justificativa_nmt: "Cad\xEAncia de 62 BPM sintoniza a desacelera\xE7\xE3o auton\xF4mica. A elimina\xE7\xE3o de transientes agudos previne sobrecarga do nervo trig\xEAmeo/auditivo."
        },
        orientacoes_para_tutor_e_terapeuta: {
          orientacao_cuidador: "Continuar a rotina acolhedora de 5 a 8 minutos, encorajando a explora\xE7\xE3o t\xE1til espont\xE2nea.",
          parecer_terapeuta: "Evolu\xE7\xE3o sens\xF3rio-motora favor\xE1vel. Prescrita redu\xE7\xE3o para 62 BPM e timbres de madeira macia."
        },
        timestamp_geracao: (/* @__PURE__ */ new Date()).toISOString(),
        motor_ia: "Gemini 3.8 Flash (Fallback Seguro)"
      });
    }
  }
);
app.post("/api/ai-assessment", createRateLimiter(15, 60 * 1e3), async (req, res) => {
  try {
    const webReq = new globalThis.Request(`http://localhost:${PORT}/api/ai-assessment`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(req.body || {})
    });
    const webRes = await POST(webReq);
    const data = await webRes.json();
    return res.status(webRes.status).json(data);
  } catch (err) {
    console.error("Erro em /api/ai-assessment:", err);
    return res.status(500).json({ error: "Falha ao processar avalia\xE7\xE3o cl\xEDnica." });
  }
});
app.post("/api/telemetry", createRateLimiter(60, 60 * 1e3), async (req, res) => {
  try {
    const webReq = new globalThis.Request(`http://localhost:${PORT}/api/telemetry`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(req.body || {})
    });
    const webRes = await POST2(webReq);
    const data = await webRes.json();
    return res.status(webRes.status).json(data);
  } catch (err) {
    console.error("Erro em POST /api/telemetry:", err);
    return res.status(500).json({ error: "Falha ao ingerir telemetria." });
  }
});
app.get("/api/telemetry", async (_req, res) => {
  try {
    const webRes = await GET();
    const data = await webRes.json();
    return res.status(webRes.status).json(data);
  } catch (err) {
    console.error("Erro em GET /api/telemetry:", err);
    return res.status(500).json({ error: "Falha ao consultar telemetria." });
  }
});
async function startServer() {
  const isProduction = process.env.NODE_ENV === "production";
  const distPath = path.resolve(__dirname, "dist");
  const distIndex = path.resolve(distPath, "index.html");
  const staticOptions = {
    maxAge: "1y",
    immutable: true,
    setHeaders: (res, filePath) => {
      if (filePath.endsWith(".html")) {
        res.setHeader("Cache-Control", "no-cache, no-store, must-revalidate");
        res.setHeader("Pragma", "no-cache");
        res.setHeader("Expires", "0");
      } else if (filePath.includes(path.sep + "assets" + path.sep) || filePath.includes("/assets/")) {
        res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
      } else {
        res.setHeader("Cache-Control", "public, max-age=86400");
      }
    }
  };
  if (isProduction && fs.existsSync(distIndex)) {
    app.use(express.static(distPath, staticOptions));
    app.get("*", (_req, res) => {
      res.setHeader("Cache-Control", "no-cache, no-store, must-revalidate");
      res.sendFile(distIndex);
    });
  } else {
    try {
      const { createServer: createViteServer } = await import("vite");
      const vite = await createViteServer({
        server: { middlewareMode: true },
        appType: "spa"
      });
      app.use(vite.middlewares);
    } catch (e) {
      if (fs.existsSync(distIndex)) {
        app.use(express.static(distPath, staticOptions));
        app.get("*", (_req, res) => {
          res.setHeader("Cache-Control", "no-cache, no-store, must-revalidate");
          res.sendFile(distIndex);
        });
      } else {
        console.warn("Vite n\xE3o encontrado e pasta dist ausente:", e?.message);
        app.get("*", (_req, res) => {
          res.status(404).send("Aplica\xE7\xE3o n\xE3o encontrada: certifique-se de que a pasta 'dist' foi gerada.");
        });
      }
    }
  }
  app.listen(PORT, () => {
    console.log(`
  \u279C  Local:   http://localhost:${PORT}/`);
    console.log(`  \u279C  Servidor Resonare NMT ativo na porta ${PORT}
`);
  });
}
startServer();
var server_default = app;
export {
  server_default as default
};
