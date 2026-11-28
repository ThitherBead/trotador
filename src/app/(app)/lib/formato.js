// Funções puras de formatação, datas e telefone. Nada de React aqui.

export const reais = (valor) =>
  Number(valor || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

// Arredonda para centavos (evita 0.1 + 0.2 = 0.30000000000000004)
export const arred = (valor) => Math.round((Number(valor) + Number.EPSILON) * 100) / 100;

const pad = (n) => String(n).padStart(2, "0");

// Datas viajam como "AAAA-MM-DD" (data local do navegador)
export function paraISO(date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}
export const hojeISO = () => paraISO(new Date());

function utc(iso) {
  const [a, m, d] = iso.slice(0, 10).split("-").map(Number);
  return Date.UTC(a, m - 1, d);
}
export const diffDias = (de, ate) => Math.round((utc(ate) - utc(de)) / 86400000);

export function somaDias(iso, n) {
  const t = new Date(utc(iso) + n * 86400000);
  return `${t.getUTCFullYear()}-${pad(t.getUTCMonth() + 1)}-${pad(t.getUTCDate())}`;
}

export const dataBR = (iso) => (iso ? iso.slice(0, 10).split("-").reverse().join("/") : "");

export function idade(nascimento, hoje) {
  if (!nascimento) return null;
  const [na, nm, nd] = nascimento.split("-").map(Number);
  const [ha, hm, hd] = hoje.split("-").map(Number);
  let anos = ha - na;
  if (hm < nm || (hm === nm && hd < nd)) anos -= 1;
  return anos;
}

export const resumoItens = (itens) => itens.map((i) => `${i.qtd}× ${i.nome}`).join(", ");

// ---------- WhatsApp (Brasil) ----------
export const soDigitos = (s) => String(s || "").replace(/\D/g, "");

// Tira o +55 se vier junto e devolve só DDD + número
export function normalizarWhats(valor) {
  let d = soDigitos(valor);
  if ((d.length === 12 || d.length === 13) && d.startsWith("55")) d = d.slice(2);
  return d;
}

// Celular: DDD + 9 + 8 dígitos (11). Fixo: DDD + 8 dígitos começando em 2–5 (10).
export function whatsValido(valor) {
  const d = normalizarWhats(valor);
  if (!/^[1-9][1-9]/.test(d)) return false;
  if (d.length === 11) return d[2] === "9";
  if (d.length === 10) return /[2-5]/.test(d[2]);
  return false;
}

export function formatarWhats(valor) {
  const d = normalizarWhats(valor);
  if (d.length === 11) return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
  if (d.length === 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return valor || "";
}

// Máscara enquanto digita: (66) 99999-9999
export function mascararWhats(valor) {
  const d = soDigitos(valor).slice(0, 11);
  if (d.length === 0) return "";
  if (d.length <= 2) return `(${d}`;
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
}

// Converte "12,50" ou "12.5" em número (NaN se vazio/inválido)
export function numero(valor) {
  const t = String(valor ?? "").trim().replace(",", ".");
  return t === "" ? NaN : Number(t);
}
