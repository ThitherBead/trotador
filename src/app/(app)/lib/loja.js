// Regras de negócio do front. Cada ação recebe o estado e devolve { estado, ... } ou { erro }.
// O estado guarda só o que aconteceu (pessoas, produtos, vendas, pagamentos e contadores de id).
// Dívida, acréscimo e totais NUNCA são guardados: vêm de lib/fiado.js.

import { gerarPagamentos, gerarVendas, pessoas, produtos } from "../data/mock";
import { situacaoFiado } from "./fiado";
import {
  arred,
  formatarWhats,
  idade,
  normalizarWhats,
  numero,
  whatsValido,
} from "./formato";

export const TTL_MS = 24 * 60 * 60 * 1000; // janela de 24h do localStorage

const falha = (erro) => ({ erro });
const maxId = (lista) => lista.reduce((m, x) => Math.max(m, x.id), 0);

export function estadoInicial(hoje, agora = Date.now()) {
  const vendas = gerarVendas(hoje);
  const pagamentos = gerarPagamentos(hoje);
  return {
    iniciadoEm: agora,
    pessoas: pessoas.map((p) => ({ ...p })),
    produtos: produtos.map((p) => ({ ...p })),
    vendas,
    pagamentos,
    // contadores que nunca descem (apagar/estornar não reaproveita id)
    contadores: {
      pessoa: maxId(pessoas) + 1,
      produto: maxId(produtos) + 1,
      venda: maxId(vendas) + 1,
      pagamento: maxId(pagamentos) + 1,
    },
  };
}

export function estadoValido(e, agora = Date.now()) {
  return Boolean(
    e &&
      typeof e.iniciadoEm === "number" &&
      agora - e.iniciadoEm < TTL_MS &&
      Array.isArray(e.pessoas) &&
      Array.isArray(e.produtos) &&
      Array.isArray(e.vendas) &&
      Array.isArray(e.pagamentos) &&
      e.contadores
  );
}

// ---------------- Produtos ----------------

function validarProduto(estado, dados, idAtual) {
  const nome = String(dados.nome || "").trim();
  const preco = numero(dados.preco);
  const estoque = numero(dados.estoque);
  if (!nome) return falha("Informe o nome do produto.");
  if (!(preco > 0)) return falha("O preço precisa ser maior que 0.");
  if (!Number.isInteger(estoque) || estoque < 0)
    return falha("O estoque precisa ser um número inteiro maior ou igual a 0.");
  const repetido = estado.produtos.some(
    (p) => p.id !== idAtual && p.nome.trim().toLowerCase() === nome.toLowerCase()
  );
  if (repetido) return falha("Já existe um produto com esse nome.");
  return { dados: { nome, preco: arred(preco), estoque } };
}

export function criarProduto(estado, dados) {
  const v = validarProduto(estado, dados, null);
  if (v.erro) return v;
  const produto = { id: estado.contadores.produto, ...v.dados, ativo: true };
  return {
    produto,
    estado: {
      ...estado,
      produtos: [...estado.produtos, produto],
      contadores: { ...estado.contadores, produto: produto.id + 1 },
    },
  };
}

// Mudar o preço não mexe nas vendas antigas: elas têm o preço copiado.
export function editarProduto(estado, dados) {
  const atual = estado.produtos.find((p) => p.id === dados.id);
  if (!atual) return falha("Produto não encontrado.");
  const v = validarProduto(estado, dados, atual.id);
  if (v.erro) return v;
  return {
    estado: {
      ...estado,
      produtos: estado.produtos.map((p) => (p.id === atual.id ? { ...p, ...v.dados } : p)),
    },
  };
}

// Ativo/inativo no lugar de apagar: vendas antigas continuam achando o produto.
export function alternarProduto(estado, id) {
  if (!estado.produtos.some((p) => p.id === id)) return falha("Produto não encontrado.");
  return {
    estado: {
      ...estado,
      produtos: estado.produtos.map((p) => (p.id === id ? { ...p, ativo: !p.ativo } : p)),
    },
  };
}

// ---------------- Pessoas ----------------

function validarPessoa(estado, dados, hoje, idAtual) {
  const nome = String(dados.nome || "").trim();
  const tipo = dados.tipo === "cliente" ? "cliente" : "convidado";
  const nascimento = dados.nascimento || "";
  const whats = normalizarWhats(dados.whatsapp);

  if (!nome) return falha("Informe o nome.");
  if (tipo === "cliente") {
    if (!nascimento) return falha("Cliente precisa da data de nascimento.");
    if (!whats) return falha("Cliente precisa do WhatsApp.");
  }
  if (nascimento && nascimento > hoje) return falha("A data de nascimento não pode estar no futuro.");

  if (whats) {
    if (!whatsValido(whats)) return falha("WhatsApp inválido. Use o formato (66) 99999-9999.");
    const duplicado = estado.pessoas.some(
      (p) => p.id !== idAtual && normalizarWhats(p.whatsapp) === whats
    );
    if (duplicado) return falha("Já existe uma pessoa cadastrada com esse WhatsApp.");
  }

  // Responsável só para menores de idade
  let responsavel = "";
  const anos = idade(nascimento, hoje);
  if (anos !== null && anos < 18) {
    const resp = normalizarWhats(dados.responsavel);
    if (!resp) return falha("Menor de idade precisa do WhatsApp do responsável.");
    if (!whatsValido(resp)) return falha("WhatsApp do responsável inválido.");
    responsavel = formatarWhats(resp);
  }

  return {
    dados: { nome, tipo, nascimento, whatsapp: whats ? formatarWhats(whats) : "", responsavel },
  };
}

export function criarPessoa(estado, dados, hoje) {
  const v = validarPessoa(estado, dados, hoje, null);
  if (v.erro) return v;
  const pessoa = { id: estado.contadores.pessoa, ...v.dados };
  return {
    pessoa,
    estado: {
      ...estado,
      pessoas: [...estado.pessoas, pessoa],
      contadores: { ...estado.contadores, pessoa: pessoa.id + 1 },
    },
  };
}

export function editarPessoa(estado, dados, hoje) {
  const atual = estado.pessoas.find((p) => p.id === dados.id);
  if (!atual) return falha("Pessoa não encontrada.");
  const v = validarPessoa(estado, dados, hoje, atual.id);
  if (v.erro) return v;
  return {
    pessoa: { ...atual, ...v.dados },
    estado: {
      ...estado,
      pessoas: estado.pessoas.map((p) => (p.id === atual.id ? { ...p, ...v.dados } : p)),
    },
  };
}

// ---------------- Vendas ----------------

export function criarVenda(estado, dados, hoje) {
  const pessoa = estado.pessoas.find((p) => p.id === Number(dados.pessoaId));
  if (!pessoa) return falha("Selecione uma pessoa.");
  if (!dados.troteiro) return falha("Selecione o troteiro responsável pela venda.");
  if (!dados.data) return falha("Informe a data da venda.");
  if (dados.data > hoje) return falha("A data da venda não pode estar no futuro.");
  if (!dados.itens?.length) return falha("Adicione ao menos um produto.");
  const pagamento = dados.pagamento === "fiado" ? "fiado" : "avista";

  // Fiado exige comprador identificado (convidado precisa de WhatsApp)
  if (pagamento === "fiado" && !whatsValido(pessoa.whatsapp))
    return falha(`Fiado exige WhatsApp. Cadastre o WhatsApp de ${pessoa.nome} antes de vender fiado.`);

  // Junta linhas repetidas do mesmo produto e confere estoque
  const porProduto = new Map();
  for (const it of dados.itens) {
    const qtd = Number(it.qtd);
    if (!Number.isInteger(qtd) || qtd <= 0)
      return falha("A quantidade precisa ser um número inteiro maior que 0.");
    porProduto.set(Number(it.produtoId), (porProduto.get(Number(it.produtoId)) || 0) + qtd);
  }

  const itens = [];
  for (const [produtoId, qtd] of porProduto) {
    const produto = estado.produtos.find((p) => p.id === produtoId);
    if (!produto) return falha("Produto não encontrado.");
    if (!produto.ativo) return falha(`${produto.nome} está inativo e não pode ser vendido.`);
    if (qtd > produto.estoque)
      return falha(`Estoque insuficiente de ${produto.nome}: restam ${produto.estoque}.`);
    // preço congelado: copiado para dentro da venda
    itens.push({ produtoId, nome: produto.nome, preco: produto.preco, qtd });
  }

  const venda = {
    id: estado.contadores.venda,
    pessoaId: pessoa.id,
    troteiro: dados.troteiro,
    data: dados.data,
    criadoEm: new Date().toISOString(),
    pagamento,
    estornada: false,
    itens,
  };

  return {
    venda,
    estado: {
      ...estado,
      vendas: [...estado.vendas, venda],
      produtos: estado.produtos.map((p) =>
        porProduto.has(p.id) ? { ...p, estoque: p.estoque - porProduto.get(p.id) } : p
      ),
      contadores: { ...estado.contadores, venda: venda.id + 1 },
    },
  };
}

// Venda não se edita: corrige-se com estorno. Devolve ao estoque e sai da ficha do cliente.
export function estornarVenda(estado, vendaId, hoje) {
  const venda = estado.vendas.find((v) => v.id === vendaId);
  if (!venda) return falha("Venda não encontrada.");
  if (venda.estornada) return falha("Esta venda já foi estornada.");

  const vendas = estado.vendas.map((v) =>
    v.id === vendaId ? { ...v, estornada: true, estornadaEm: new Date().toISOString() } : v
  );

  if (venda.pagamento === "fiado") {
    const sit = situacaoFiado(venda.pessoaId, vendas, estado.pagamentos, hoje);
    if (sit.credito > 0.004)
      return falha(
        "Esta venda já recebeu pagamentos que ficariam sem dívida para abater. Não dá para estornar."
      );
  }

  const devolvido = new Map(venda.itens.map((i) => [i.produtoId, i.qtd]));
  return {
    estado: {
      ...estado,
      vendas,
      produtos: estado.produtos.map((p) =>
        devolvido.has(p.id) ? { ...p, estoque: p.estoque + devolvido.get(p.id) } : p
      ),
    },
  };
}

// ---------------- Pagamentos do fiado ----------------

export function registrarPagamento(estado, dados, hoje) {
  const pessoa = estado.pessoas.find((p) => p.id === Number(dados.pessoaId));
  if (!pessoa) return falha("Pessoa não encontrada.");
  if (!dados.troteiro) return falha("Selecione o troteiro que recebeu o pagamento.");
  const valor = arred(numero(dados.valor));
  if (!(valor > 0)) return falha("Informe um valor maior que 0.");

  const sit = situacaoFiado(pessoa.id, estado.vendas, estado.pagamentos, hoje);
  if (valor > sit.saldo + 0.004)
    return falha(`O pagamento não pode passar do saldo devedor (${sit.saldo.toFixed(2).replace(".", ",")}).`);

  const pagamento = {
    id: estado.contadores.pagamento,
    pessoaId: pessoa.id,
    valor,
    data: hoje,
    criadoEm: new Date().toISOString(),
    troteiro: dados.troteiro,
  };
  return {
    pagamento,
    estado: {
      ...estado,
      pagamentos: [...estado.pagamentos, pagamento],
      contadores: { ...estado.contadores, pagamento: pagamento.id + 1 },
    },
  };
}

