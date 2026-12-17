/**
 * Utilitários de formatação, validação e manipulação de arquivos (CSV / XLS)
 * para a plataforma Sonikra Clinical Music Care
 */

// Formata telefone dinamicamente: Fixo (10 dígitos) ou Celular (11 dígitos)
export function formatPhone(val: string): string {
  const digits = val.replace(/\D/g, '').slice(0, 11);
  if (digits.length === 0) return '';
  if (digits.length <= 2) return `(${digits}`;
  if (digits.length <= 6) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  if (digits.length <= 10) {
    // Fixo: (XX) XXXX-XXXX
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  }
  // Celular: (XX) X XXXX-XXXX
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 3)} ${digits.slice(3, 7)}-${digits.slice(7)}`;
}

// Formata CEP brasileiro (XXXXX-XXX)
export function formatCep(val: string): string {
  const digits = val.replace(/\D/g, '').slice(0, 8);
  if (digits.length <= 5) return digits;
  return `${digits.slice(0, 5)}-${digits.slice(5)}`;
}

// Formata CPF brasileiro (XXX.XXX.XXX-XX)
export function formatCpf(val: string): string {
  const digits = val.replace(/\D/g, '').slice(0, 11);
  if (digits.length <= 3) return digits;
  if (digits.length <= 6) return `${digits.slice(0, 3)}.${digits.slice(3)}`;
  if (digits.length <= 9) return `${digits.slice(0, 3)}.${digits.slice(3, 6)}.${digits.slice(6)}`;
  return `${digits.slice(0, 3)}.${digits.slice(3, 6)}.${digits.slice(6, 9)}-${digits.slice(9)}`;
}

// Formata CNPJ brasileiro (XX.XXX.XXX/XXXX-XX)
export function formatCnpj(val: string): string {
  const digits = val.replace(/\D/g, '').slice(0, 14);
  if (digits.length <= 2) return digits;
  if (digits.length <= 5) return `${digits.slice(0, 2)}.${digits.slice(2)}`;
  if (digits.length <= 8) return `${digits.slice(0, 2)}.${digits.slice(2, 5)}.${digits.slice(5)}`;
  if (digits.length <= 12) return `${digits.slice(0, 2)}.${digits.slice(2, 5)}.${digits.slice(5, 8)}/${digits.slice(8)}`;
  return `${digits.slice(0, 2)}.${digits.slice(2, 5)}.${digits.slice(5, 8)}/${digits.slice(8, 12)}-${digits.slice(12)}`;
}

// Validação de e-mail com regex RFC
export function validateEmail(email: string): boolean {
  if (!email) return false;
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email.trim());
}

// Calcula idade exata em anos a partir de data no formato YYYY-MM-DD
export function calculateAge(birthDateString: string): number | null {
  if (!birthDateString) return null;
  const birthDate = new Date(birthDateString);
  if (isNaN(birthDate.getTime())) return null;

  const today = new Date();
  let age = today.getFullYear() - birthDate.getFullYear();
  const m = today.getMonth() - birthDate.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }
  return age >= 0 ? age : null;
}

// Consulta automática de endereço pelo CEP usando a API pública gratuita ViaCEP
export interface ViaCepResponse {
  cep: string;
  logradouro: string;
  complemento: string;
  bairro: string;
  localidade: string;
  uf: string;
  erro?: boolean;
}

export async function fetchAddressByCep(cep: string): Promise<ViaCepResponse | null> {
  const cleanCep = cep.replace(/\D/g, '');
  if (cleanCep.length !== 8) return null;

  try {
    const res = await fetch(`https://viacep.com.br/ws/${cleanCep}/json/`);
    if (!res.ok) return null;
    const data: ViaCepResponse = await res.json();
    if (data.erro) return null;
    return data;
  } catch (err) {
    console.warn('Erro ao consultar ViaCEP:', err);
    return null;
  }
}

// Utilitário de sanitização contra CSV/XLS Formula Injection (CWE-1236 — M-01)
export function sanitizeCsvCell(value: any): string {
  const str = value === null || value === undefined ? '' : String(value);
  // Se começar (mesmo após espaços) com caracteres de fórmula (=, +, -, @, tab, CR, LF), prefixa com apóstrofo
  if (/^[\s]*[=+\-@\t\r\n]/.test(str)) {
    return `'${str}`;
  }
  return str;
}

// Utilitário de escape de entidades HTML para prevenção de XSS na geração de planilhas HTML/XML
function escapeHtmlEntities(value: any): string {
  if (value === null || value === undefined) return '';
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

// Exportador seguro para CSV com BOM UTF-8 (compatível 100% com Microsoft Excel)
export function exportToCsv<T extends Record<string, any>>(
  rows: T[],
  columns: { key: keyof T; header: string }[],
  filename = 'cadastros_sonikra.csv'
) {
  if (!rows || rows.length === 0) return;

  const separator = ';'; // Padrão Excel pt-BR
  const headerLine = columns
    .map((c) => `"${sanitizeCsvCell(c.header).replace(/"/g, '""')}"`)
    .join(separator);

  const rowLines = rows.map((row) =>
    columns
      .map((col) => {
        const val = row[col.key];
        const safeVal = sanitizeCsvCell(val);
        return `"${safeVal.replace(/"/g, '""')}"`;
      })
      .join(separator)
  );

  const csvContent = '\uFEFF' + [headerLine, ...rowLines].join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

// Exportador compatível com XLS (HTML Table XML que o Excel abre nativamente sem avisos)
export function exportToXls<T extends Record<string, any>>(
  rows: T[],
  columns: { key: keyof T; header: string }[],
  filename = 'cadastros_sonikra.xls'
) {
  if (!rows || rows.length === 0) return;

  const headerHtml = columns
    .map(
      (c) =>
        `<th style="background-color:#0F766E;color:#FFFFFF;padding:8px;font-family:Arial;">${escapeHtmlEntities(
          sanitizeCsvCell(c.header)
        )}</th>`
    )
    .join('');

  const rowsHtml = rows
    .map(
      (row, idx) =>
        `<tr style="background-color:${idx % 2 === 0 ? '#FFFFFF' : '#F7F9FA'};">` +
        columns
          .map((col) => {
            const val = row[col.key];
            const safeStrVal = escapeHtmlEntities(sanitizeCsvCell(val));
            return `<td style="padding:6px;border:1px solid #E2E8F0;font-family:Arial;">${safeStrVal}</td>`;
          })
          .join('') +
        '</tr>'
    )
    .join('');

  const template = `
    <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">
    <head>
      <meta charset="utf-8">
      <!--[if gte mso 9]><xml><x:ExcelWorkbook><x:ExcelWorksheets><x:ExcelWorksheet><x:Name>Cadastros</x:Name><x:WorksheetOptions><x:DisplayGridlines/></x:WorksheetOptions></x:ExcelWorksheet></x:ExcelWorksheets></x:ExcelWorkbook></xml><![endif]-->
    </head>
    <body>
      <table border="1" style="border-collapse:collapse;">
        <thead><tr>${headerHtml}</tr></thead>
        <tbody>${rowsHtml}</tbody>
      </table>
    </body>
    </html>
  `;

  const blob = new Blob(['\uFEFF' + template], { type: 'application/vnd.ms-excel;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

// Leitor/Parser de arquivo CSV importado
export function parseCsvText(csvText: string): Array<Record<string, string>> {
  const clean = csvText.replace(/^\uFEFF/, '').trim();
  const lines = clean.split(/\r?\n/).filter((l) => l.trim().length > 0);
  if (lines.length < 2) return [];

  // Detecta se o separador é ponto-e-vírgula ou vírgula
  const firstLine = lines[0];
  const separator = (firstLine.match(/;/g) || []).length >= (firstLine.match(/,/g) || []).length ? ';' : ',';

  // Helper para separar colunas respeitando aspas
  const splitLine = (text: string) => {
    const result: string[] = [];
    let cur = '';
    let inQuotes = false;
    for (let i = 0; i < text.length; i++) {
      const char = text[i];
      if (char === '"') {
        if (inQuotes && text[i + 1] === '"') {
          cur += '"';
          i++;
        } else {
          inQuotes = !inQuotes;
        }
      } else if (char === separator && !inQuotes) {
        result.push(cur.trim());
        cur = '';
      } else {
        cur += char;
      }
    }
    result.push(cur.trim());
    return result;
  };

  const headers = splitLine(lines[0]).map((h) => h.toLowerCase().replace(/[^a-z0-9_]/g, '_'));

  const parsedRows: Array<Record<string, string>> = [];
  for (let i = 1; i < lines.length; i++) {
    const values = splitLine(lines[i]);
    const row: Record<string, string> = {};
    headers.forEach((header, index) => {
      row[header] = values[index] || '';
    });
    parsedRows.push(row);
  }

  return parsedRows;
}
