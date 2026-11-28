"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import Badge from "../../components/Badge";
import PessoaForm from "../../components/PessoaForm";
import { useLoja } from "../../context/LojaContext";
import { cmpRecente, linkCobranca, situacaoFiado, totalDaVenda } from "../../lib/fiado";
import { dataBR, idade, reais, resumoItens, whatsValido } from "../../lib/formato";
import { btnCinza, card, subtitulo, tabela, td, th, titulo } from "../../lib/ui";

export default function PerfilPessoa() {
  const { id } = useParams();
  const { pessoas, vendas, pagamentos, hoje, editarPessoa } = useLoja();
  const [editando, setEditando] = useState(false);

  const pessoa = pessoas.find((p) => p.id === Number(id));
  if (!pessoa) {
    return (
      <div>
        <h1 className={titulo}>Pessoa não encontrada</h1>
        <Link className="underline" href="/pessoas">
          Voltar para a lista
        </Link>
      </div>
    );
  }

  const sit = situacaoFiado(pessoa.id, vendas, pagamentos, hoje);
  const compras = vendas.filter((v) => v.pessoaId === pessoa.id).sort(cmpRecente);
  const anos = idade(pessoa.nascimento, hoje);
  const menor = anos !== null && anos < 18;
  const podeCobrar = sit.saldo > 0 && whatsValido(pessoa.whatsapp);

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-bold">{pessoa.nome}</h1>
        <Link href="/pessoas" className="text-sm underline">
          ← Pessoas
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className={card}>
          {editando ? (
            <PessoaForm
              inicial={pessoa}
              textoBotao="Salvar alterações"
              onCancelar={() => setEditando(false)}
              onSalvar={(dados) => {
                const r = editarPessoa({ id: pessoa.id, ...dados });
                if (!r.erro) setEditando(false);
                return r;
              }}
            />
          ) : (
            <div className="flex flex-col gap-2 text-sm">
              <p>
                <Badge tom={pessoa.tipo === "cliente" ? "verde" : "cinza"}>{pessoa.tipo}</Badge>
              </p>
              <p className="text-neutral-300">WhatsApp: {pessoa.whatsapp || "não informado"}</p>
              {pessoa.nascimento && (
                <p className="text-neutral-300">
                  Nascimento: {dataBR(pessoa.nascimento)} ({anos} anos)
                </p>
              )}
              {menor && <p className="text-neutral-300">Responsável: {pessoa.responsavel || "não informado"}</p>}
              <div className="mt-3">
                <button onClick={() => setEditando(true)} className={btnCinza}>
                  Editar
                </button>
              </div>
            </div>
          )}
        </div>

        <div className={card}>
          <h2 className={subtitulo}>Fiado</h2>
          {sit.saldo > 0 ? (
            <>
              <p className="text-3xl font-bold text-red-500">Deve {reais(sit.saldo)}</p>
              <p className="mb-3 text-sm text-neutral-300">
                {reais(sit.original)} + {reais(sit.acrescimo)} de acréscimo
                {sit.pago > 0 ? ` − ${reais(sit.pago)} pagos` : ""}
              </p>
              <div className="flex flex-wrap gap-3">
                <Link href={`/fiado/${pessoa.id}`} className={btnCinza}>
                  Registrar pagamento
                </Link>
                {podeCobrar && (
                  <a href={linkCobranca(pessoa, sit, reais)} target="_blank" rel="noreferrer" className={btnCinza}>
                    Cobrar no WhatsApp
                  </a>
                )}
              </div>
            </>
          ) : (
            <p className="text-2xl font-bold text-green-500">Sem dívidas</p>
          )}
        </div>
      </div>

      <div className={`${card} mt-6 overflow-x-auto`}>
        <h2 className={subtitulo}>Compras</h2>
        <table className={tabela}>
          <thead>
            <tr>
              <th className={th}>Venda</th>
              <th className={th}>Data</th>
              <th className={th}>Itens</th>
              <th className={th}>Pagamento</th>
              <th className={th}>Total</th>
            </tr>
          </thead>
          <tbody>
            {compras.map((v) => (
              <tr key={v.id} className={v.estornada ? "opacity-50" : ""}>
                <td className={td}>
                  <Link className="underline" href={`/vendas/${v.id}`}>
                    #{v.id}
                  </Link>
                </td>
                <td className={td}>{dataBR(v.data)}</td>
                <td className={td}>{resumoItens(v.itens)}</td>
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
            {compras.length === 0 && (
              <tr>
                <td className={td} colSpan={5}>
                  Nenhuma compra ainda.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
