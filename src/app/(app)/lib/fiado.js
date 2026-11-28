import { arred, diffDias } from "./formato";

export const DIAS_CARENCIA = 7; // até o 7º dia não cobra nada
export const ACRESCIMO_POR_DIA = 2; // R$ 2,00 por dia a partir do 8º dia
export const TETO_ACRESCIMO = 1; // teto: 100% do valor original da venda

// Do mais novo para o mais antigo (data, depois criação, depois id)
export const cmpRecente = (a, b) =>
  b.data.localeCompare(a.data) ||
  (b.criadoEm || "").localeCompare(a.criadoEm || "") ||
  b.id - a.id;

const cmpAntigo = (a, b) => a.data.localeCompare(b.data) || a.id - b.id;

// Total da venda = soma de preço (congelado) x quantidade, SEM acréscimo
export function totalDaVenda(venda) {
  return arred(venda.itens.reduce((soma, item) => soma + item.preco * item.qtd, 0));
}

// Dias corridos desde a venda (0 se a data for hoje)
export function diasDeFiado(dataVenda, hoje) {
  return Math.max(0, diffDias(dataVenda, hoje));
}

// Dias que passaram da carência: 8º dia = 1, 9º dia = 2... nunca negativo
export function diasDeAtraso(dataVenda, hoje) {
  return Math.max(0, diasDeFiado(dataVenda, hoje) - DIAS_CARENCIA);
}

// Acréscimo calculado na hora, cada venda com o seu relógio. Nunca é guardado.
export function acrescimo(venda, hoje) {
  if (venda.pagamento !== "fiado" || venda.estornada) return 0;
  const bruto = diasDeAtraso(venda.data, hoje) * ACRESCIMO_POR_DIA;
  return arred(Math.min(bruto, totalDaVenda(venda) * TETO_ACRESCIMO));
}

/**
 * Situação do fiado de uma pessoa, toda calculada a partir das vendas e pagamentos.
 * Os pagamentos são aplicados em ordem cronológica, sempre na dívida mais antiga primeiro.
 * Quando uma venda é quitada, o relógio dela para (o acréscimo congela na data da quitação).
 */
export function situacaoFiado(pessoaId, vendas, pagamentos, hoje) {
  const linhas = vendas
    .filter((v) => v.pessoaId === pessoaId && v.pagamento === "fiado" && !v.estornada)
    .sort(cmpAntigo)
    .map((venda) => ({ venda, total: totalDaVenda(venda), pago: 0, quitadaEm: null }));

  const pagos = pagamentos.filter((p) => p.pessoaId === pessoaId).sort(cmpAntigo);

  let credito = 0; // pagamento que sobrou sem dívida para abater (não deveria acontecer)
  for (const pg of pagos) {
    let resto = pg.valor;
    for (const l of linhas) {
      if (resto <= 0.004) break;
      if (l.quitadaEm || l.venda.data > pg.data) continue;
      const devido = l.total + acrescimo(l.venda, pg.data);
      const falta = arred(devido - l.pago);
      if (falta <= 0) {
        l.quitadaEm = pg.data;
        continue;
      }
      const aplica = Math.min(falta, resto);
      l.pago = arred(l.pago + aplica);
      resto = arred(resto - aplica);
      if (arred(devido - l.pago) <= 0) l.quitadaEm = pg.data;
    }
    credito = arred(credito + resto);
  }

  const itens = linhas.map((l) => {
    const ref = l.quitadaEm || hoje;
    const acr = acrescimo(l.venda, ref);
    const devido = arred(l.total + acr);
    const dias = diasDeFiado(l.venda.data, ref);
    return {
      venda: l.venda,
      total: l.total, // valor original
      acrescimo: acr,
      devido, // original + acréscimo
      pago: l.pago,
      saldo: Math.max(0, arred(devido - l.pago)),
      quitada: Boolean(l.quitadaEm),
      dias,
      diasAtraso: diasDeAtraso(l.venda.data, ref),
      diasParaAtrasar: Math.max(0, DIAS_CARENCIA + 1 - dias),
    };
  });

  const abertas = itens.filter((i) => !i.quitada && i.saldo > 0.004);
  const soma = (campo) => arred(abertas.reduce((s, i) => s + i[campo], 0));
  return {
    itens, // todas as vendas fiadas (inclusive quitadas)
    abertas,
    original: soma("total"),
    acrescimo: soma("acrescimo"),
    pago: soma("pago"), // já abatido nas vendas ainda em aberto
    saldo: soma("saldo"), // original + acréscimo - pago
    credito,
  };
}

export function dividaDaPessoa(pessoaId, vendas, pagamentos, hoje) {
  return situacaoFiado(pessoaId, vendas, pagamentos, hoje).saldo;
}

// Quem deve alguma coisa agora. Venda à vista nunca entra aqui; fiado quitado também não.
export function devedores(pessoas, vendas, pagamentos, hoje) {
  return pessoas
    .map((pessoa) => {
      const sit = situacaoFiado(pessoa.id, vendas, pagamentos, hoje);
      if (!sit.abertas.length) return null;
      const ultima = sit.abertas.map((i) => i.venda).sort(cmpRecente)[0];
      return { pessoa, sit, ultima };
    })
    .filter(Boolean);
}

// Botão de cobrança: abre o WhatsApp com a mensagem pronta
export function linkCobranca(pessoa, sit, reais) {
  const numero = String(pessoa.whatsapp || "").replace(/\D/g, "");
  const fone = numero.startsWith("55") && numero.length > 11 ? numero : `55${numero}`;
  const primeiro = pessoa.nome.split(" ")[0];
  const texto =
    `Olá, ${primeiro}! Aqui é da equipe do Trotador. ` +
    `Consta um fiado em aberto: valor original ${reais(sit.original)}` +
    ` + acréscimo por atraso ${reais(sit.acrescimo)}` +
    (sit.pago > 0 ? ` - já pago ${reais(sit.pago)}` : "") +
    ` = total devido ${reais(sit.saldo)}. Podemos combinar o pagamento?`;
  return `https://wa.me/${fone}?text=${encodeURIComponent(texto)}`;
}
