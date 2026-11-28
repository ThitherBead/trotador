"use client";

import { useEffect, useState } from "react";
import { useLoja } from "../context/LojaContext";

const dois = (n) => String(n).padStart(2, "0");

// Timer da janela de 24h do localStorage: mostra quanto falta para os dados de teste voltarem ao mock.
export default function Cronometro() {
  const { expiraEm, reiniciar } = useLoja();
  const [agora, setAgora] = useState(() => Date.now());

  useEffect(() => {
    const t = setInterval(() => setAgora(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  const restante = Math.max(0, expiraEm - agora);
  const h = Math.floor(restante / 3600000);
  const m = Math.floor((restante % 3600000) / 60000);
  const s = Math.floor((restante % 60000) / 1000);

  return (
    <div className="flex items-center gap-3 rounded-lg bg-neutral-700 px-4 py-2 text-sm text-neutral-100">
      <span className="text-neutral-300">Dados locais (24h) expiram em</span>
      <span className="font-mono text-lg font-bold" aria-live="off">
        {dois(h)}:{dois(m)}:{dois(s)}
      </span>
      <button
        onClick={reiniciar}
        className="rounded-md border border-neutral-500 px-2 py-1 text-xs hover:bg-neutral-600"
      >
        Reiniciar dados de teste
      </button>
    </div>
  );
}
