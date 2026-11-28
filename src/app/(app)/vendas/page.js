"use client";

import Link from "next/link";
import { useState } from "react";
import Badge from "../components/Badge";
import { useLoja } from "../context/LojaContext";
import { cmpRecente, totalDaVenda } from "../lib/fiado";
import { dataBR, reais, resumoItens } from "../lib/formato";
import { btnVerde, campo, card, tabela, td, th } from "../lib/ui";

export default function Vendas() {
  const { vendas, pessoas } = useLoja();
  const [busca, setBusca] = useState("");
  const [filtro, setFiltro] = useState("todas");

  const nomeDe = (id) => pessoas.find((p) => p.id === id)?.nome ?? "—";
  const termo = busca.trim().toLowerCase();

  const filtradas = [...vendas].sort(cmpRecente).filter((v) => {
    if (filtro === "estornadas" ? !v.estornada : v.estornada) return false;
    if (filtro === "avista" && v.pagamento !== "avista") return false;
    if (filtro === "fiado" && v.pagamento !== "fiado") return false;
    return (
      !termo || nomeDe(v.pessoaId).toLowerCase().includes(termo) || v.troteiro.toLowerCase().includes(termo)
    );
  });

  return (
    <div>
      <div className="mb-6 flex items-center justify-between gap-3">
        <h1 className="text-3xl font-bold">Vendas</h1>
        <Link href="/vendas/nova" className={btnVerde}>
          Nova venda
        </Link>
      </div>

      <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <input
          className={`${campo} sm:col-span-2`}
          placeholder="Buscar por pessoa ou troteiro"
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
        />
        <select className={campo} value={filtro} onChange={(e) => setFiltro(e.target.value)}>
          <option value="todas">Todas (sem estornos)</option>
          <option value="avista">À vista</option>
          <option value="fiado">Fiado</option>
          <option value="estornadas">Estornadas</option>
        </select>
      </div>

      <div className={`${card} overflow-x-auto`}>
        <table className={tabela}>
          <thead>
            <tr>
              <th className={th}>#</th>
              <th className={th}>Data</th>
              <th className={th}>Pessoa</th>
              <th className={th}>Itens</th>
              <th className={th}>Troteiro</th>
              <th className={th}>Pagamento</th>
              <th className={th}>Total</th>
            </tr>
          </thead>
          <tbody>
            {filtradas.map((v) => (
              <tr key={v.id} className={v.estornada ? "opacity-50" : ""}>
                <td className={td}>
                  <Link className="underline" href={`/vendas/${v.id}`}>
                    #{v.id}
                  </Link>
                </td>
                <td className={td}>{dataBR(v.data)}</td>
                <td className={`${td} font-semibold`}>{nomeDe(v.pessoaId)}</td>
                <td className={td}>{resumoItens(v.itens)}</td>
                <td className={td}>{v.troteiro}</td>
                <td className={td}>
                  {v.estornada ? (
                    <Badge tom="vermelho">estornada</Badge>
                  ) : (
                    <Badge tom={v.pagamento === "fiado" ? "amarelo" : "verde"}>
                      {v.pagamento === "fiado" ? "fiado" : "à vista"}
                    </Badge>
                  )}
                </td>
                <td className={`${td} font-semibold`}>{reais(totalDaVenda(v))}</td>
              </tr>
            ))}
            {filtradas.length === 0 && (
              <tr>
                <td className={td} colSpan={7}>
                  Nenhuma venda encontrada.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
