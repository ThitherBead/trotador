"use client";

import Link from "next/link";
import Cronometro from "./components/Cronometro";
import { useLoja } from "./context/LojaContext";
import { cmpRecente, devedores, totalDaVenda } from "./lib/fiado";
import { arred, dataBR, reais, resumoItens } from "./lib/formato";
import { card, subtitulo } from "./lib/ui";

const vazio = <p className="text-sm text-neutral-400">Nada por aqui ainda.</p>;
const lista = "divide-y divide-neutral-600 text-sm";

export default function Home() {
  const { pessoas, vendas, pagamentos, hoje } = useLoja();

  // Venda estornada não conta em nada
  const validas = vendas.filter((v) => !v.estornada);

  // Total vendido: soma de todas as vendas (sem acréscimo) e o que cada pessoa comprou
  const totalVendido = arred(validas.reduce((s, v) => s + totalDaVenda(v), 0));
  const porPessoa = pessoas
    .map((pessoa) => {
      const dela = validas.filter((v) => v.pessoaId === pessoa.id);
      const itens = new Map();
      for (const v of dela) {
        for (const i of v.itens) itens.set(i.nome, (itens.get(i.nome) || 0) + i.qtd);
      }
      return {
        pessoa,
        total: arred(dela.reduce((s, v) => s + totalDaVenda(v), 0)),
        resumo: [...itens].map(([nome, qtd]) => `${qtd}× ${nome}`).join(", "),
      };
    })
    .filter((r) => r.total > 0)
    .sort((a, b) => b.total - a.total);

  // Vendas recentes: só à vista, mais novas primeiro
  const recentes = validas
    .filter((v) => v.pagamento === "avista")
    .sort(cmpRecente)
    .slice(0, 5);

  // Fiado vira devedor. A receber = soma dos saldos de todos os devedores.
  const lDevedores = devedores(pessoas, vendas, pagamentos, hoje);
  const aReceber = arred(lDevedores.reduce((s, d) => s + d.sit.saldo, 0));
  const devedoresRecentes = [...lDevedores].sort((a, b) => cmpRecente(a.ultima, b.ultima)).slice(0, 3);
  const maioresDevedores = [...lDevedores].sort((a, b) => b.sit.saldo - a.sit.saldo).slice(0, 3);

  const nomeDe = (id) => pessoas.find((p) => p.id === id)?.nome ?? "—";

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-bold">Visão geral</h1>
        <Cronometro />
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <div className={card}>
          <h2 className={subtitulo}>Total vendido</h2>
          <p className="text-3xl font-bold text-green-400">{reais(totalVendido)}</p>
          <p className="mb-3 text-xs text-neutral-400">
            Soma de todas as vendas (à vista e fiado), sem o acréscimo de atraso.
          </p>
          {porPessoa.length === 0 ? (
            vazio
          ) : (
            <ul className={lista}>
              {porPessoa.map((r) => (
                <li key={r.pessoa.id} className="flex items-start justify-between gap-3 py-2">
                  <div>
                    <Link className="font-semibold hover:underline" href={`/pessoas/${r.pessoa.id}`}>
                      {r.pessoa.nome}
                    </Link>
                    <p className="text-neutral-300">{r.resumo}</p>
                  </div>
                  <span className="font-semibold">{reais(r.total)}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className={card}>
          <h2 className={subtitulo}>A receber</h2>
          <p className={`text-3xl font-bold ${aReceber > 0 ? "text-red-500" : "text-green-400"}`}>
            {reais(aReceber)}
          </p>
          <p className="mb-3 text-xs text-neutral-400">
            Soma dos saldos devedores de todos os clientes (valor original + acréscimo − pagamentos).
          </p>
          <p className="text-sm text-neutral-300">
            {lDevedores.length === 0
              ? "Ninguém deve nada."
              : `${lDevedores.length} ${lDevedores.length === 1 ? "pessoa deve" : "pessoas devem"}.`}
          </p>
          <Link href="/fiado" className="mt-3 inline-block text-sm underline">
            Ver fiado
          </Link>
        </div>

        <div className={card}>
          <h2 className={subtitulo}>Vendas recentes</h2>
          <p className="mb-3 text-xs text-neutral-400">Só vendas à vista, da mais nova para a mais antiga.</p>
          {recentes.length === 0 ? (
            vazio
          ) : (
            <ul className={lista}>
              {recentes.map((v) => (
                <li key={v.id} className="flex items-start justify-between gap-3 py-2">
                  <div>
                    <Link className="font-semibold hover:underline" href={`/vendas/${v.id}`}>
                      {nomeDe(v.pessoaId)}
                    </Link>
                    <p className="text-neutral-300">
                      {resumoItens(v.itens)} · {dataBR(v.data)}
                    </p>
                  </div>
                  <span className="font-semibold">{reais(totalDaVenda(v))}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className={card}>
          <h2 className={subtitulo}>Devedores recentes</h2>
          <p className="mb-3 text-xs text-neutral-400">Top 3 pela venda fiada mais recente.</p>
          {devedoresRecentes.length === 0 ? (
            vazio
          ) : (
            <ul className={lista}>
              {devedoresRecentes.map((d) => (
                <li key={d.pessoa.id} className="flex items-start justify-between gap-3 py-2">
                  <div>
                    <Link className="font-semibold hover:underline" href={`/fiado/${d.pessoa.id}`}>
                      {d.pessoa.nome}
                    </Link>
                    <p className="text-neutral-300">Fiado em {dataBR(d.ultima.data)}</p>
                  </div>
                  <span className="font-semibold text-red-500">{reais(d.sit.saldo)}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className={card}>
          <h2 className={subtitulo}>Maiores devedores</h2>
          <p className="mb-3 text-xs text-neutral-400">Top 3 pela maior dívida somada.</p>
          {maioresDevedores.length === 0 ? (
            vazio
          ) : (
            <ol className={lista}>
              {maioresDevedores.map((d, i) => (
                <li key={d.pessoa.id} className="flex items-center justify-between gap-3 py-2">
                  <span>
                    <span className="mr-2 text-neutral-400">{i + 1}º</span>
                    <Link className="font-semibold hover:underline" href={`/fiado/${d.pessoa.id}`}>
                      {d.pessoa.nome}
                    </Link>
                  </span>
                  <span className="font-semibold text-red-500">{reais(d.sit.saldo)}</span>
                </li>
              ))}
            </ol>
          )}
        </div>
      </div>
    </div>
  );
}
