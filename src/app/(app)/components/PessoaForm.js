"use client";

import { useState } from "react";
import { useLoja } from "../context/LojaContext";
import { idade, mascararWhats } from "../lib/formato";
import { btnCinza, btnVerde, campo, rotulo } from "../lib/ui";

// Formulário de cadastro/edição de pessoa. "onSalvar" recebe os dados e devolve { erro } ou { pessoa }.
export default function PessoaForm({ inicial, onSalvar, onCancelar, textoBotao = "Salvar" }) {
  const { hoje } = useLoja();
  const [f, setF] = useState({
    tipo: inicial?.tipo || "cliente",
    nome: inicial?.nome || "",
    nascimento: inicial?.nascimento || "",
    whatsapp: inicial?.whatsapp || "",
    responsavel: inicial?.responsavel || "",
  });
  const [erro, setErro] = useState("");

  const anos = idade(f.nascimento, hoje);
  const menor = anos !== null && anos < 18;
  const cliente = f.tipo === "cliente";
  const mudar = (campoNome) => (e) => setF({ ...f, [campoNome]: e.target.value });

  function enviar(e) {
    e.preventDefault();
    const r = onSalvar({ ...f, responsavel: menor ? f.responsavel : "" });
    setErro(r?.erro || "");
  }

  return (
    <form onSubmit={enviar} className="flex max-w-xl flex-col gap-4">
      <label className="flex flex-col gap-1">
        <span className={rotulo}>Tipo</span>
        <select className={campo} value={f.tipo} onChange={mudar("tipo")}>
          <option value="cliente">Cliente</option>
          <option value="convidado">Convidado</option>
        </select>
      </label>

      <label className="flex flex-col gap-1">
        <span className={rotulo}>Nome *</span>
        <input className={campo} value={f.nome} onChange={mudar("nome")} />
      </label>

      <label className="flex flex-col gap-1">
        <span className={rotulo}>Nascimento {cliente ? "*" : "(opcional)"}</span>
        <input type="date" max={hoje} className={campo} value={f.nascimento} onChange={mudar("nascimento")} />
      </label>

      <label className="flex flex-col gap-1">
        <span className={rotulo}>
          WhatsApp {cliente ? "*" : "(obrigatório só para fiado)"}
        </span>
        <input
          className={campo}
          inputMode="tel"
          placeholder="(66) 99999-9999"
          value={f.whatsapp}
          onChange={(e) => setF({ ...f, whatsapp: mascararWhats(e.target.value) })}
        />
      </label>

      {menor && (
        <label className="flex flex-col gap-1">
          <span className={rotulo}>WhatsApp do responsável * (menor de idade)</span>
          <input
            className={campo}
            inputMode="tel"
            placeholder="(66) 99999-9999"
            value={f.responsavel}
            onChange={(e) => setF({ ...f, responsavel: mascararWhats(e.target.value) })}
          />
        </label>
      )}

      {erro && <p className="text-sm text-red-400">{erro}</p>}

      <div className="flex gap-3">
        <button type="submit" className={btnVerde}>
          {textoBotao}
        </button>
        {onCancelar && (
          <button type="button" onClick={onCancelar} className={btnCinza}>
            Cancelar
          </button>
        )}
      </div>
    </form>
  );
}
