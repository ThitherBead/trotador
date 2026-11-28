"use client";

import { useState } from "react";
import Badge from "../components/Badge";
import { useLoja } from "../context/LojaContext";
import { reais } from "../lib/formato";
import { btnCinza, btnVerde, campo, card, rotulo, subtitulo, tabela, td, th, titulo } from "../lib/ui";

const vazio = { nome: "", preco: "", estoque: "" };

// Produtos funcionam como estoque: mesma lista usada na Nova venda.
export default function Produtos() {
  const { produtos, contadores, criarProduto, editarProduto, alternarProduto } = useLoja();
  const [f, setF] = useState(vazio);
  const [editandoId, setEditandoId] = useState(null);
  const [erro, setErro] = useState("");
  const [ok, setOk] = useState("");

  const mudar = (nome) => (e) => setF({ ...f, [nome]: e.target.value });

  function salvar(e) {
    e.preventDefault();
    const r = editandoId ? editarProduto({ id: editandoId, ...f }) : criarProduto(f);
    if (r.erro) {
      setErro(r.erro);
      setOk("");
      return;
    }
    setOk(editandoId ? "Produto atualizado." : `Produto #${r.produto.id} adicionado.`);
    setErro("");
    setEditandoId(null);
    setF(vazio);
  }

  function editar(p) {
    setEditandoId(p.id);
    setF({ nome: p.nome, preco: String(p.preco).replace(".", ","), estoque: String(p.estoque) });
    setErro("");
    setOk("");
  }

  function cancelar() {
    setEditandoId(null);
    setF(vazio);
    setErro("");
  }

  const tomEstoque = (p) => (p.estoque === 0 ? "vermelho" : p.estoque <= 5 ? "amarelo" : "verde");

  return (
    <div>
      <h1 className={titulo}>Produtos</h1>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <form onSubmit={salvar} className={`${card} flex flex-col gap-4 xl:order-2`}>
          <h2 className={subtitulo}>{editandoId ? `Editar produto #${editandoId}` : "Novo produto"}</h2>
          <p className="text-sm text-neutral-300">
            ID: <span className="font-mono font-bold">#{editandoId ?? contadores.produto}</span>{" "}
            <span className="text-neutral-400">(automático)</span>
          </p>
          <label className="flex flex-col gap-1">
            <span className={rotulo}>Nome *</span>
            <input className={campo} value={f.nome} onChange={mudar("nome")} />
          </label>
          <label className="flex flex-col gap-1">
            <span className={rotulo}>Preço (R$) *</span>
            <input className={campo} inputMode="decimal" placeholder="0,00" value={f.preco} onChange={mudar("preco")} />
          </label>
          <label className="flex flex-col gap-1">
            <span className={rotulo}>Estoque (unidades) *</span>
            <input className={campo} inputMode="numeric" placeholder="0" value={f.estoque} onChange={mudar("estoque")} />
          </label>
          {erro && <p className="text-sm text-red-400">{erro}</p>}
          {ok && <p className="text-sm text-green-400">{ok}</p>}
          <div className="flex gap-3">
            <button type="submit" className={btnVerde}>
              {editandoId ? "Salvar" : "Adicionar"}
            </button>
            {editandoId && (
              <button type="button" onClick={cancelar} className={btnCinza}>
                Cancelar
              </button>
            )}
          </div>
          {editandoId && (
            <p className="text-xs text-neutral-400">Mudar o preço não altera vendas antigas: elas guardam o preço da época.</p>
          )}
        </form>

        <div className={`${card} overflow-x-auto xl:order-1 xl:col-span-2`}>
          <table className={tabela}>
            <thead>
              <tr>
                <th className={th}>ID</th>
                <th className={th}>Produto</th>
                <th className={th}>Preço</th>
                <th className={th}>Estoque</th>
                <th className={th}>Status</th>
                <th className={th}></th>
              </tr>
            </thead>
            <tbody>
              {produtos.map((p) => (
                <tr key={p.id} className={p.ativo ? "" : "opacity-60"}>
                  <td className={`${td} font-mono`}>#{p.id}</td>
                  <td className={`${td} font-semibold`}>{p.nome}</td>
                  <td className={td}>{reais(p.preco)}</td>
                  <td className={td}>
                    <Badge tom={tomEstoque(p)}>{p.estoque}</Badge>
                  </td>
                  <td className={td}>
                    <Badge tom={p.ativo ? "verde" : "cinza"}>{p.ativo ? "ativo" : "inativo"}</Badge>
                  </td>
                  <td className={`${td} whitespace-nowrap text-right`}>
                    <button onClick={() => editar(p)} className="mr-3 underline">
                      Editar
                    </button>
                    <button onClick={() => alternarProduto(p.id)} className="underline">
                      {p.ativo ? "Inativar" : "Ativar"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-3 text-xs text-neutral-400">
            Produto inativo não aparece na Nova venda, mas continua nas vendas antigas. O estoque baixa a cada venda e volta no estorno.
          </p>
        </div>
      </div>
    </div>
  );
}
