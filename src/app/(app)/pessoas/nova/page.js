"use client";

import { useRouter } from "next/navigation";
import PessoaForm from "../../components/PessoaForm";
import { useLoja } from "../../context/LojaContext";
import { titulo } from "../../lib/ui";

export default function NovaPessoa() {
  const { criarPessoa } = useLoja();
  const router = useRouter();

  function salvar(dados) {
    const r = criarPessoa(dados);
    if (!r.erro) router.push(`/pessoas/${r.pessoa.id}`);
    return r;
  }

  return (
    <div>
      <h1 className={titulo}>Nova pessoa</h1>
      <PessoaForm onSalvar={salvar} onCancelar={() => router.push("/pessoas")} textoBotao="Cadastrar" />
    </div>
  );
}
