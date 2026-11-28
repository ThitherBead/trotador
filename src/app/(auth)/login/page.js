"use client";

import { useRouter } from "next/navigation";
import { campo, rotulo } from "../../(app)/lib/ui";

// Login só visual (fora do escopo do MVP): qualquer clique em "Entrar" vai para o dashboard.
export default function Login() {
  const router = useRouter();

  return (
    <div className="flex min-h-screen items-center justify-center bg-neutral-950 p-6 text-neutral-100">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          router.push("/");
        }}
        className="flex w-full max-w-sm flex-col gap-4 rounded-lg bg-neutral-800 p-8"
      >
        <h1 className="text-center text-3xl font-bold">Trotador</h1>
        <p className="text-center text-sm text-neutral-400">Entre para gerenciar o trote</p>

        <label className="flex flex-col gap-1">
          <span className={rotulo}>E-mail</span>
          <input type="email" className={campo} placeholder="voce@exemplo.com" />
        </label>
        <label className="flex flex-col gap-1">
          <span className={rotulo}>Senha</span>
          <input type="password" className={campo} placeholder="••••••••" />
        </label>

        <button
          type="submit"
          className="rounded-lg bg-green-600 px-5 py-3 font-bold text-white hover:bg-green-700"
        >
          Entrar
        </button>
        <p className="text-center text-xs text-neutral-500">Tela apenas visual: sem autenticação real por enquanto.</p>
      </form>
    </div>
  );
}
