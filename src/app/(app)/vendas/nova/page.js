"use client";

import Link from "next/link";
import { useState } from "react";
import Badge from "../../components/Badge";
import { useLoja } from "../../context/LojaContext";
import { cmpRecente, situacaoFiado, totalDaVenda } from "../../lib/fiado";
import { arred, dataBR, idade, reais, resumoItens, whatsValido } from "../../lib/formato";
import { btnCinza, campo, titulo } from "../../lib/ui";
import { troteiros } from "../../data/mock";

export default function NovaVenda() {
  const { pessoas, produtos, vendas, pagamentos, hoje, criarVenda } = useLoja();

  const [pessoaId, setPessoaId] = useState("");
  const [produtoId, setProdutoId] = useState("");
  const [quantidade, setQuantidade] = useState(1);
  const [carrinho, setCarrinho] = useState([]); // [{ produtoId, qtd }]
  const [data, setData] = useState(hoje);
  const [troteiro, setTroteiro] = useState("");
  const [pagamento, setPagamento] = useState("avista");
  const [aviso, setAviso] = useState("");
  const [erro, setErro] = useState("");

  const pessoa = pessoas.find((p) => p.id === Number(pessoaId));
  const produto = produtos.find((p) => p.id === Number(produtoId));
  const vendaveis = produtos.filter((p) => p.ativo && p.estoque > 0);

  // Quanto já está no carrinho do produto escolhido, para não passar do estoque
  const noCarrinho = carrinho.find((c) => c.produtoId === Number(produtoId))?.qtd ?? 0;
  const disponivel = produto ? produto.estoque - noCarrinho : 0;
  const qtdValida = Number.isInteger(quantidade) && quantidade > 0;
  const podeAdicionar = produto && qtdValida && quantidade <= disponivel;

  const linhas = carrinho.map((c) => {
    const p = produtos.find((x) => x.id === c.produtoId);
    return { ...c, nome: p.nome, preco: p.preco, subtotal: arred(p.preco * c.qtd) };
  });
  const total = arred(linhas.reduce((s, l) => s + l.subtotal, 0));
  const podeAplicar = pessoa && troteiro && carrinho.length > 0;

  // Ficha do cliente: tudo calculado na hora
  const sit = pessoa ? situacaoFiado(pessoa.id, vendas, pagamentos, hoje) : null;
  const compras = pessoa
    ? vendas
        .filter((v) => v.pessoaId === pessoa.id && !v.estornada)
        .sort(cmpRecente)
        .slice(0, 5)
    : [];
  const menor = pessoa && idade(pessoa.nascimento, hoje) !== null && idade(pessoa.nascimento, hoje) < 18;
  const semWhatsParaFiado = pagamento === "fiado" && pessoa && !whatsValido(pessoa.whatsapp);

  function adicionar() {
    const id = Number(produtoId);
    setCarrinho((atual) =>
      atual.some((c) => c.produtoId === id)
        ? atual.map((c) => (c.produtoId === id ? { ...c, qtd: c.qtd + quantidade } : c))
        : [...atual, { produtoId: id, qtd: quantidade }]
    );
    setProdutoId("");
    setQuantidade(1);
    setAviso("");
    setErro("");
  }

  function aplicar() {
    const r = criarVenda({ pessoaId, troteiro, data, pagamento, itens: carrinho });
    if (r.erro) {
      setErro(r.erro);
      setAviso("");
      return;
    }
    setErro("");
    setAviso(
      `Venda #${r.venda.id} lançada: ${resumoItens(r.venda.itens)} para ${pessoa.nome} (${reais(
        totalDaVenda(r.venda)
      )}, ${pagamento === "fiado" ? "fiado" : "à vista"}).`
    );
    setCarrinho([]);
  }

  return (
    <div>
      <h1 className={titulo}>Nova venda</h1>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Coluna esquerda: nome + ficha */}
        <div className="flex flex-col gap-6">
          <label className="flex flex-col gap-2">
            <span className="text-lg font-semibold">Nome:</span>
            <select
              className={campo}
              value={pessoaId}
              onChange={(e) => {
                setPessoaId(e.target.value);
                setAviso("");
                setErro("");
              }}
            >
              <option value="">Selecione uma pessoa</option>
              {pessoas.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.nome}
                </option>
              ))}
            </select>
          </label>

          <div>
            <h2 className="mb-2 text-lg font-semibold">Ficha do cliente:</h2>
            <div className="min-h-64 rounded-lg bg-neutral-700 p-5 text-neutral-100">
              {pessoa ? (
                <div className="flex h-full flex-col gap-2">
                  <p className="text-xl font-bold">
                    <Link className="hover:underline" href={`/pessoas/${pessoa.id}`}>
                      {pessoa.nome}
                    </Link>
                  </p>
                  <p className="text-sm text-neutral-300">
                    Tipo: <span className="capitalize">{pessoa.tipo}</span>
                  </p>
                  <p className="text-sm text-neutral-300">WhatsApp: {pessoa.whatsapp || "não informado"}</p>
                  {pessoa.nascimento && (
                    <p className="text-sm text-neutral-300">Nascimento: {dataBR(pessoa.nascimento)}</p>
                  )}
                  {menor && pessoa.responsavel && (
                    <p className="text-sm text-neutral-300">Responsável: {pessoa.responsavel}</p>
                  )}

                  <div className="mt-2 border-t border-neutral-600 pt-2">
                    <p className="mb-1 text-sm font-semibold">Últimas compras</p>
                    {compras.length === 0 ? (
                      <p className="text-sm text-neutral-400">Nenhuma compra ainda.</p>
                    ) : (
                      <ul className="space-y-1 text-sm text-neutral-300">
                        {compras.map((v) => (
                          <li key={v.id} className="flex flex-wrap items-center gap-2">
                            <span>
                              {dataBR(v.data)} · {resumoItens(v.itens)} · {reais(totalDaVenda(v))}
                            </span>
                            <Badge tom={v.pagamento === "fiado" ? "amarelo" : "verde"}>
                              {v.pagamento === "fiado" ? "fiado" : "à vista"}
                            </Badge>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  <p
                    className={`mt-auto pt-4 text-2xl font-bold ${
                      sit.saldo > 0 ? "text-red-500" : "text-green-500"
                    }`}
                  >
                    {sit.saldo > 0 ? `Deve ${reais(sit.saldo)}` : "Sem dívidas"}
                  </p>
                  {sit.saldo > 0 && (
                    <p className="text-xs text-neutral-300">
                      {reais(sit.original)} + {reais(sit.acrescimo)} de acréscimo
                      {sit.pago > 0 ? ` − ${reais(sit.pago)} pagos` : ""}
                    </p>
                  )}
                </div>
              ) : (
                <p className="text-neutral-400">Selecione uma pessoa para ver a ficha.</p>
              )}
            </div>
          </div>
        </div>

        {/* Coluna direita: produto, carrinho, data e aplicar */}
        <div className="flex flex-col gap-6">
          <label className="flex flex-col gap-2">
            <span className="text-lg font-semibold">Produto:</span>
            <select
              className={campo}
              value={produtoId}
              onChange={(e) => {
                setProdutoId(e.target.value);
                setQuantidade(1);
                setAviso("");
              }}
            >
              <option value="">Selecione um produto</option>
              {vendaveis.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.nome} ({reais(p.preco)}) · estoque {p.estoque}
                </option>
              ))}
            </select>
          </label>

          <div className="grid grid-cols-2 gap-4">
            <label className="flex flex-col gap-2">
              <span className="text-lg font-semibold">Quantidade:</span>
              <input
                type="number"
                min="1"
                step="1"
                className={campo}
                value={quantidade}
                onChange={(e) => setQuantidade(Number(e.target.value))}
              />
            </label>
            <div className="flex items-end">
              <button onClick={adicionar} disabled={!podeAdicionar} className={`${btnCinza} w-full py-2.5`}>
                Adicionar item
              </button>
            </div>
          </div>
          {produto && qtdValida && quantidade > disponivel && (
            <p className="-mt-3 text-sm text-red-400">
              Estoque insuficiente: só há {disponivel} de {produto.nome} disponível.
            </p>
          )}

          {linhas.length > 0 && (
            <ul className="divide-y divide-neutral-600 rounded-lg bg-neutral-700 px-4 text-sm text-neutral-100">
              {linhas.map((l) => (
                <li key={l.produtoId} className="flex items-center justify-between gap-3 py-2">
                  <span>
                    {l.qtd}× {l.nome} ({reais(l.preco)})
                  </span>
                  <span className="flex items-center gap-3">
                    <span className="font-semibold">{reais(l.subtotal)}</span>
                    <button
                      onClick={() => setCarrinho(carrinho.filter((c) => c.produtoId !== l.produtoId))}
                      className="text-red-400 hover:underline"
                    >
                      remover
                    </button>
                  </span>
                </li>
              ))}
            </ul>
          )}

          <div className="grid grid-cols-2 gap-4">
            <label className="flex flex-col gap-2">
              <span className="text-lg font-semibold">Pagamento:</span>
              <select className={campo} value={pagamento} onChange={(e) => setPagamento(e.target.value)}>
                <option value="avista">À vista</option>
                <option value="fiado">Fiado</option>
              </select>
            </label>
            <label className="flex flex-col gap-2">
              <span className="text-lg font-semibold">Troteiro:</span>
              <select className={campo} value={troteiro} onChange={(e) => setTroteiro(e.target.value)}>
                <option value="">Quem vendeu?</option>
                {troteiros.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {semWhatsParaFiado && (
            <p className="-mt-3 text-sm text-yellow-400">
              Fiado exige WhatsApp. <Link className="underline" href={`/pessoas/${pessoa.id}`}>Cadastre o de {pessoa.nome}</Link> antes.
            </p>
          )}

          <label className="flex flex-col gap-2">
            <span className="text-lg font-semibold">Data da venda:</span>
            <input
              type="date"
              max={hoje}
              className={campo}
              value={data}
              onChange={(e) => setData(e.target.value)}
            />
          </label>

          <div className="mt-auto flex flex-col items-end gap-3">
            <p className="text-lg">
              Total: <span className="font-bold">{reais(total)}</span>
            </p>
            <button
              onClick={aplicar}
              disabled={!podeAplicar}
              className="rounded-lg bg-green-600 px-8 py-4 text-xl font-bold text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:bg-neutral-600 disabled:text-neutral-400"
            >
              Aplicar?
            </button>
            {erro && <p className="text-right text-sm text-red-400">{erro}</p>}
            {aviso && <p className="text-right text-sm text-green-400">{aviso}</p>}
          </div>
        </div>
      </div>
    </div>
  );
}
