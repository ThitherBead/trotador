"use client";

import Link from "next/link";
import { useLoja } from "../context/LojaContext";
import { devedores, linkCobranca } from "../lib/fiado";
import { arred, dataBR, reais, whatsValido } from "../lib/formato";
import { btnCinza, card, subtitulo, tabela, td, th, titulo } from "../lib/ui";

export default function Fiado() {
  const { pessoas, vendas, pagamentos, hoje } = useLoja();

  const lista = devedores(pessoas, vendas, pagamentos, hoje).sort((a, b) => b.sit.saldo - a.sit.saldo);
  const aReceber = arred(lista.reduce((s, d) => s + d.sit.saldo, 0));

  return (
    <div>
      <h1 className={titulo}>Fiado</h1>

      <div className={`${card} mb-6`}>
        <h2 className={subtitulo}>A receber</h2>
        <p className={`text-3xl font-bold ${aReceber > 0 ? "text-red-500" : "text-green-400"}`}>
          {reais(aReceber)}
        </p>
        <p className="text-xs text-neutral-400">
          Acréscimo de R$ 2,00 por dia a partir do 8º dia, com teto de 100% do valor original. Calculado na hora.
        </p>
      </div>

      <div className={`${card} overflow-x-auto`}>
        <table className={tabela}>
          <thead>
            <tr>
              <th className={th}>Devedor</th>
              <th className={th}>Fiado mais antigo</th>
              <th className={th}>Original</th>
              <th className={th}>Acréscimo</th>
              <th className={th}>Pago</th>
              <th className={th}>Total devido</th>
              <th className={th}></th>
            </tr>
          </thead>
          <tbody>
            {lista.map(({ pessoa, sit }) => {
              const maisAntiga = sit.abertas[0].venda.data;
              return (
                <tr key={pessoa.id}>
                  <td className={`${td} font-semibold`}>
                    <Link className="hover:underline" href={`/fiado/${pessoa.id}`}>
                      {pessoa.nome}
                    </Link>
                  </td>
                  <td className={td}>{dataBR(maisAntiga)}</td>
                  <td className={td}>{reais(sit.original)}</td>
                  <td className={td}>{reais(sit.acrescimo)}</td>
                  <td className={td}>{sit.pago > 0 ? `− ${reais(sit.pago)}` : "—"}</td>
                  <td className={`${td} font-bold text-red-500`}>{reais(sit.saldo)}</td>
                  <td className={`${td} whitespace-nowrap text-right`}>
                    <Link href={`/fiado/${pessoa.id}`} className={`${btnCinza} mr-2`}>
                      Receber
                    </Link>
                    {whatsValido(pessoa.whatsapp) ? (
                      <a href={linkCobranca(pessoa, sit, reais)} target="_blank" rel="noreferrer" className={btnCinza}>
                        Cobrar
                      </a>
                    ) : (
                      <span className="text-xs text-neutral-400">sem WhatsApp</span>
                    )}
                  </td>
                </tr>
              );
            })}
            {lista.length === 0 && (
              <tr>
                <td className={td} colSpan={7}>
                  Ninguém deve nada. 🎉
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
