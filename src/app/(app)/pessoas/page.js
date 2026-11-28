"use client";

import Link from "next/link";
import { useState } from "react";
import Badge from "../components/Badge";
import { useLoja } from "../context/LojaContext";
import { dividaDaPessoa } from "../lib/fiado";
import { soDigitos, reais } from "../lib/formato";
import { btnVerde, campo, card, tabela, td, th, titulo } from "../lib/ui";

export default function Pessoas() {
  const { pessoas, vendas, pagamentos, hoje } = useLoja();
  const [busca, setBusca] = useState("");
  const [tipo, setTipo] = useState("todos");

  const termo = busca.trim().toLowerCase();
  const digitos = soDigitos(busca);
  const filtradas = pessoas.filter(
    (p) =>
      (tipo === "todos" || p.tipo === tipo) &&
      (!termo ||
        p.nome.toLowerCase().includes(termo) ||
        (digitos && soDigitos(p.whatsapp).includes(digitos)))
  );

  return (
    <div>
      <div className="mb-6 flex items-center justify-between gap-3">
        <h1 className="text-3xl font-bold">Pessoas</h1>
        <Link href="/pessoas/nova" className={`${btnVerde} inline-block`}>
          Nova pessoa
        </Link>
      </div>

      <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <input
          className={`${campo} sm:col-span-2`}
          placeholder="Buscar por nome ou WhatsApp"
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
        />
        <select className={campo} value={tipo} onChange={(e) => setTipo(e.target.value)}>
          <option value="todos">Todos</option>
          <option value="cliente">Clientes</option>
          <option value="convidado">Convidados</option>
        </select>
      </div>

      <div className={`${card} overflow-x-auto`}>
        <table className={tabela}>
          <thead>
            <tr>
              <th className={th}>Nome</th>
              <th className={th}>Tipo</th>
              <th className={th}>WhatsApp</th>
              <th className={th}>Deve</th>
            </tr>
          </thead>
          <tbody>
            {filtradas.map((p) => {
              const divida = dividaDaPessoa(p.id, vendas, pagamentos, hoje);
              return (
                <tr key={p.id}>
                  <td className={`${td} font-semibold`}>
                    <Link className="hover:underline" href={`/pessoas/${p.id}`}>
                      {p.nome}
                    </Link>
                  </td>
                  <td className={td}>
                    <Badge tom={p.tipo === "cliente" ? "verde" : "cinza"}>{p.tipo}</Badge>
                  </td>
                  <td className={td}>{p.whatsapp || "—"}</td>
                  <td className={`${td} font-semibold ${divida > 0 ? "text-red-500" : "text-neutral-400"}`}>
                    {divida > 0 ? reais(divida) : "—"}
                  </td>
                </tr>
              );
            })}
            {filtradas.length === 0 && (
              <tr>
                <td className={td} colSpan={4}>
                  Nenhuma pessoa encontrada.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
