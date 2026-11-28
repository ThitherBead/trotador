import { somaDias } from "../lib/formato";

// Dados de mentira, só para o front. Depois vêm do back-end.
// As datas das vendas são relativas a "hoje" (mesmos intervalos do mock original),
// assim os relógios de atraso do fiado sempre ficam interessantes para testar.

export const troteiros = ["Marcos", "Julia"];

export const pessoas = [
  { id: 1, nome: "Ana Souza", tipo: "cliente", whatsapp: "(66) 99999-1111", nascimento: "2008-03-14", responsavel: "(66) 99999-0000" },
  { id: 2, nome: "Bruno Lima", tipo: "cliente", whatsapp: "(66) 99999-2222", nascimento: "2007-11-02", responsavel: "" },
  { id: 3, nome: "Carla Mendes", tipo: "convidado", whatsapp: "(66) 99999-3333", nascimento: "", responsavel: "" },
  { id: 4, nome: "Diego Rocha", tipo: "cliente", whatsapp: "(66) 99999-4444", nascimento: "2009-07-21", responsavel: "(66) 99999-4000" },
  { id: 5, nome: "Elisa Prado", tipo: "cliente", whatsapp: "(66) 99999-5555", nascimento: "1985-01-30", responsavel: "" },
  { id: 6, nome: "Fábio (visitante)", tipo: "convidado", whatsapp: "", nascimento: "", responsavel: "" },
];

// "estoque" = quantidade disponível agora; "ativo" = pode ser vendido (nunca apagamos produto)
export const produtos = [
  { id: 1, nome: "Pastel", preco: 6, estoque: 30, ativo: true },
  { id: 2, nome: "Refrigerante", preco: 5, estoque: 24, ativo: true },
  { id: 3, nome: "Brigadeiro", preco: 3, estoque: 45, ativo: true },
  { id: 4, nome: "Camiseta do trote", preco: 35, estoque: 7, ativo: true },
];

// O preço fica copiado dentro de cada item (regra RN06: preço congelado na venda)
function venda(id, pessoaId, troteiro, hoje, diasAtras, pagamento, itens) {
  const data = somaDias(hoje, -diasAtras);
  return { id, pessoaId, troteiro, data, criadoEm: `${data}T12:00:00`, pagamento, estornada: false, itens };
}

export function gerarVendas(hoje) {
  return [
    venda(1, 1, "Marcos", hoje, 18, "fiado", [{ produtoId: 4, nome: "Camiseta do trote", preco: 35, qtd: 1 }]),
    venda(2, 1, "Marcos", hoje, 8, "fiado", [{ produtoId: 1, nome: "Pastel", preco: 6, qtd: 2 }]),
    venda(3, 2, "Julia", hoje, 5, "avista", [{ produtoId: 2, nome: "Refrigerante", preco: 5, qtd: 1 }]),
    venda(4, 3, "Julia", hoje, 7, "fiado", [{ produtoId: 3, nome: "Brigadeiro", preco: 3, qtd: 5 }]),
    venda(5, 4, "Marcos", hoje, 26, "fiado", [{ produtoId: 4, nome: "Camiseta do trote", preco: 35, qtd: 2 }]),
    venda(6, 5, "Julia", hoje, 2, "avista", [{ produtoId: 1, nome: "Pastel", preco: 6, qtd: 3 }]),
    venda(7, 6, "Marcos", hoje, 1, "avista", [{ produtoId: 2, nome: "Refrigerante", preco: 5, qtd: 2 }]),
  ];
}

export function gerarPagamentos(hoje) {
  const data = somaDias(hoje, -13);
  return [{ id: 1, pessoaId: 4, valor: 30, data, criadoEm: `${data}T12:00:00`, troteiro: "Julia" }];
}
