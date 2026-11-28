"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import Badge from "../../components/Badge";
import { useLoja } from "../../context/LojaContext";
import { linkCobranca, situacaoFiado } from "../../lib/fiado";
import { dataBR, reais, resumoItens, whatsValido } from "../../lib/formato";
import { troteiros } from "../../data/mock";
import { btnCinza, btnVerde, campo, card, rotulo, subtitulo, tabela, td, th, titulo } from "../../lib/ui";

export default function PagamentoFiado() {
  const { id } = useParams();
  const { pessoas, vendas, pagamentos, hoje, registrarPagamento } = useLoja();
  const [valor, setValor] = useState("");
  const [troteiro, setTroteiro] = useState("");
  const [erro, setErro] = useState("");
  const [ok, setOk] = useState("");

  const pessoa = pessoas.find((p) => p.id === Number(id));
  if (!pessoa) {
    return (
      <div>
        <h1 className={titulo}>Pessoa não encontrada</h1>
        <Link className="underline" href="/fiado">
          Voltar para o fiado
        </Link>
      </div>
    );
  }

  const sit = situacaoFiado(pessoa.id, vendas, pagamentos, hoje);
  const historico = pagamentos
    .filter((p) => p.pessoaId === pessoa.id)
    .sort((a, b) => b.data.localeCompare(a.data) || b.id - a.id);

  function registrar(e) {
    e.preventDefault();
    const r = registrarPagamento({ pessoaId: pessoa.id, valor, troteiro });
    if (r.erro) {
      setErro(r.erro);
      setOk("");
      return;
    }
    setErro("");
    setOk(`Pagamento de ${reais(r.pagamento.valor)} registrado.`);
    setValor("");
  }

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-bold">Fiado de {pessoa.nome}</h1>
        <Link href="/fiado" className="text-sm underline">
          ← Fiado
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className={card}>
          <h2 className={subtitulo}>Resumo</h2>
          <div className="space-y-1 text-sm">
            <p>
              Valor original: <b>{reais(sit.original)}</b>
            </p>
            <p>
              + Acréscimo: <b>{reais(sit.acrescimo)}</b>
            </p>
            {sit.pago > 0 && (
              <p>
                − Já pago: <b>{reais(sit.pago)}</b>
              </p>
            )}
          </div>
          <p className={`mt-2 text-3xl font-bold ${sit.saldo > 0 ? "text-red-500" : "text-green-500"}`}>
            {sit.saldo > 0 ? `Total devido ${reais(sit.saldo)}` : "Sem dívidas"}
          </p>
          {sit.saldo > 0 && whatsValido(pessoa.whatsapp) && (
            <a
              href={linkCobranca(pessoa, sit, reais)}
              target="_blank"
              rel="noreferrer"
              className={`${btnCinza} mt-4`}
            >
              Cobrar no WhatsApp
            </a>
          )}
          {sit.saldo > 0 && !whatsValido(pessoa.whatsapp) && (
            <p className="mt-3 text-sm text-yellow-400">Sem WhatsApp cadastrado para cobrar.</p>
          )}
        </div>

        <form onSubmit={registrar} className={`${card} flex flex-col gap-4`}>
          <h2 className={subtitulo}>Registrar pagamento</h2>
          <label className="flex flex-col gap-1">
            <span className={rotulo}>Valor (R$)</span>
            <div className="flex gap-2">
              <input
                className={campo}
                inputMode="decimal"
                placeholder="0,00"
                value={valor}
                onChange={(e) => setValor(e.target.value)}
              />
              <button
                type="button"
                disabled={sit.saldo <= 0}
                onClick={() => setValor(String(sit.saldo).replace(".", ","))}
                className={`${btnCinza} whitespace-nowrap`}
              >
                Quitar tudo
              </button>
            </div>
          </label>
          <label className="flex flex-col gap-1">
            <span className={rotulo}>Troteiro que recebeu</span>
            <select className={campo} value={troteiro} onChange={(e) => setTroteiro(e.target.value)}>
              <option value="">Selecione</option>
              {troteiros.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </label>
          {erro && <p className="text-sm text-red-400">{erro}</p>}
          {ok && <p className="text-sm text-green-400">{ok}</p>}
          <button type="submit" disabled={sit.saldo <= 0} className={btnVerde}>
            Registrar
          </button>
          <p className="text-xs text-neutral-400">
            O ideal é quitar tudo de uma vez. Pagamento parcial abate as dívidas mais antigas primeiro e não pode
            passar do saldo devedor.
          </p>
        </form>
      </div>

      <div className={`${card} mt-6 overflow-x-auto`}>
        <h2 className={subtitulo}>Vendas fiadas</h2>
        <table className={tabela}>
          <thead>
            <tr>
              <th className={th}>Venda</th>
              <th className={th}>Data</th>
              <th className={th}>Itens</th>
              <th className={th}>Original</th>
              <th className={th}>Acréscimo</th>
              <th className={th}>Pago</th>
              <th className={th}>Saldo</th>
              <th className={th}>Relógio</th>
            </tr>
          </thead>
          <tbody>
            {sit.itens.map((i) => (
              <tr key={i.venda.id}>
                <td className={td}>
                  <Link className="underline" href={`/vendas/${i.venda.id}`}>
                    #{i.venda.id}
                  </Link>
                </td>
                <td className={td}>{dataBR(i.venda.data)}</td>
                <td className={td}>{resumoItens(i.venda.itens)}</td>
                <td className={td}>{reais(i.total)}</td>
                <td className={td}>{reais(i.acrescimo)}</td>
                <td className={td}>{i.pago > 0 ? reais(i.pago) : "—"}</td>
                <td className={`${td} font-semibold ${i.saldo > 0 ? "text-red-500" : ""}`}>{reais(i.saldo)}</td>
                <td className={td}>
                  {i.quitada || i.saldo <= 0 ? (
                    <Badge tom="verde">quitada</Badge>
                  ) : i.diasParaAtrasar > 0 ? (
                    <Badge tom="amarelo">
                      acréscimo em {i.diasParaAtrasar} {i.diasParaAtrasar === 1 ? "dia" : "dias"}
                    </Badge>
                  ) : (
                    <Badge tom="vermelho">
                      {i.diasAtraso} {i.diasAtraso === 1 ? "dia" : "dias"} de atraso
                    </Badge>
                  )}
                </td>
              </tr>
            ))}
            {sit.itens.length === 0 && (
              <tr>
                <td className={td} colSpan={8}>
                  Nenhuma venda fiada.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {historico.length > 0 && (
        <div className={`${card} mt-6`}>
          <h2 className={subtitulo}>Pagamentos recebidos</h2>
          <ul className="divide-y divide-neutral-600 text-sm">
            {historico.map((p) => (
              <li key={p.id} className="flex justify-between py-2">
                <span>
                  {dataBR(p.data)} · recebido por {p.troteiro}
                </span>
                <span className="font-semibold">{reais(p.valor)}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
