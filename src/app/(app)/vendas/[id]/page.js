"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import Badge from "../../components/Badge";
import { useLoja } from "../../context/LojaContext";
import { situacaoFiado, totalDaVenda } from "../../lib/fiado";
import { dataBR, reais } from "../../lib/formato";
import { btnVermelho, card, subtitulo, tabela, td, th, titulo } from "../../lib/ui";

export default function DetalheVenda() {
  const { id } = useParams();
  const { vendas, pessoas, pagamentos, hoje, estornarVenda } = useLoja();
  const [erro, setErro] = useState("");

  const venda = vendas.find((v) => v.id === Number(id));
  if (!venda) {
    return (
      <div>
        <h1 className={titulo}>Venda não encontrada</h1>
        <Link className="underline" href="/vendas">
          Voltar para a lista
        </Link>
      </div>
    );
  }

  const pessoa = pessoas.find((p) => p.id === venda.pessoaId);
  const total = totalDaVenda(venda);
  const fiado = venda.pagamento === "fiado" && !venda.estornada;
  const linha = fiado
    ? situacaoFiado(venda.pessoaId, vendas, pagamentos, hoje).itens.find((i) => i.venda.id === venda.id)
    : null;

  function estornar() {
    const ok = window.confirm(
      `Estornar a venda #${venda.id}? Os itens voltam ao estoque e a venda sai da ficha de ${pessoa?.nome}.`
    );
    if (!ok) return;
    const r = estornarVenda(venda.id);
    setErro(r.erro || "");
  }

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-bold">
          Venda #{venda.id}{" "}
          {venda.estornada && <Badge tom="vermelho">estornada</Badge>}
        </h1>
        <Link href="/vendas" className="text-sm underline">
          ← Vendas
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className={card}>
          <h2 className={subtitulo}>Dados</h2>
          <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
            <dt className="text-neutral-300">Pessoa</dt>
            <dd>
              <Link className="font-semibold underline" href={`/pessoas/${venda.pessoaId}`}>
                {pessoa?.nome}
              </Link>
            </dd>
            <dt className="text-neutral-300">Troteiro</dt>
            <dd>{venda.troteiro}</dd>
            <dt className="text-neutral-300">Data</dt>
            <dd>{dataBR(venda.data)}</dd>
            <dt className="text-neutral-300">Pagamento</dt>
            <dd>{venda.pagamento === "fiado" ? "Fiado" : "À vista"}</dd>
            {venda.estornada && (
              <>
                <dt className="text-neutral-300">Estornada em</dt>
                <dd>{dataBR(venda.estornadaEm)}</dd>
              </>
            )}
          </dl>
        </div>

        <div className={card}>
          <h2 className={subtitulo}>Fiado</h2>
          {linha ? (
            <div className="space-y-1 text-sm">
              <p>
                Valor original: <b>{reais(linha.total)}</b>
              </p>
              <p>
                Acréscimo: <b>{reais(linha.acrescimo)}</b>{" "}
                <span className="text-neutral-400">
                  ({linha.diasAtraso} {linha.diasAtraso === 1 ? "dia" : "dias"} de atraso)
                </span>
              </p>
              <p>
                Total devido: <b>{reais(linha.devido)}</b>
              </p>
              {linha.pago > 0 && (
                <p>
                  Já pago: <b>{reais(linha.pago)}</b>
                </p>
              )}
              <p className={`pt-2 text-2xl font-bold ${linha.saldo > 0 ? "text-red-500" : "text-green-500"}`}>
                {linha.saldo > 0 ? `Saldo ${reais(linha.saldo)}` : "Quitada"}
              </p>
              <p className="text-xs text-neutral-400">
                {linha.quitada
                  ? "O relógio de atraso parou na quitação."
                  : linha.diasParaAtrasar > 0
                    ? `Faltam ${linha.diasParaAtrasar} ${linha.diasParaAtrasar === 1 ? "dia" : "dias"} para começar o acréscimo.`
                    : "Acréscimo de R$ 2,00 por dia (teto de 100% do valor original)."}
              </p>
            </div>
          ) : (
            <p className="text-sm text-neutral-300">
              {venda.estornada ? "Venda estornada: não gera dívida." : "Venda à vista: sem dívida."}
            </p>
          )}
        </div>
      </div>

      <div className={`${card} mt-6 overflow-x-auto`}>
        <h2 className={subtitulo}>Itens (preço da época)</h2>
        <table className={tabela}>
          <thead>
            <tr>
              <th className={th}>Produto</th>
              <th className={th}>Preço</th>
              <th className={th}>Qtd</th>
              <th className={th}>Subtotal</th>
            </tr>
          </thead>
          <tbody>
            {venda.itens.map((i) => (
              <tr key={i.produtoId}>
                <td className={td}>{i.nome}</td>
                <td className={td}>{reais(i.preco)}</td>
                <td className={td}>{i.qtd}</td>
                <td className={td}>{reais(i.preco * i.qtd)}</td>
              </tr>
            ))}
            <tr>
              <td className={`${td} font-bold`} colSpan={3}>
                Total
              </td>
              <td className={`${td} font-bold`}>{reais(total)}</td>
            </tr>
          </tbody>
        </table>
      </div>

      {!venda.estornada && (
        <div className="mt-6">
          <button onClick={estornar} className={btnVermelho}>
            Estornar venda
          </button>
          <p className="mt-2 text-xs text-neutral-400">
            Venda não se edita. O estorno devolve os itens ao estoque e tira a venda da ficha do cliente.
          </p>
          {erro && <p className="mt-2 text-sm text-red-400">{erro}</p>}
        </div>
      )}
    </div>
  );
}
