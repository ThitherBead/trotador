"use client";

import { createContext, useContext, useEffect, useState } from "react";
import {
  TTL_MS,
  alternarProduto,
  criarPessoa,
  criarProduto,
  criarVenda,
  editarPessoa,
  editarProduto,
  estadoInicial,
  estadoValido,
  estornarVenda,
  registrarPagamento,
} from "../lib/loja";
import { hojeISO } from "../lib/formato";

const CHAVE = "trotador:v1";
const Contexto = createContext(null);

// Lê do localStorage; se não tem nada, está corrompido ou passou de 24h, volta ao mock.
function carregar(hoje) {
  try {
    const bruto = localStorage.getItem(CHAVE);
    if (bruto) {
      const salvo = JSON.parse(bruto);
      if (estadoValido(salvo)) return salvo;
    }
  } catch {
    // localStorage bloqueado ou JSON ruim: segue com o mock
  }
  return estadoInicial(hoje);
}

// Provider compartilhado entre dashboard, produtos, nova venda e demais telas.
export function LojaProvider({ children }) {
  const [estado, setEstado] = useState(null);
  const [hoje, setHoje] = useState("");

  // Só carrega no navegador (evita diferença entre servidor e cliente)
  useEffect(() => {
    const h = hojeISO();
    setHoje(h);
    setEstado(carregar(h));
  }, []);

  // Salva a cada mudança
  useEffect(() => {
    if (!estado) return;
    try {
      localStorage.setItem(CHAVE, JSON.stringify(estado));
    } catch {
      // sem espaço ou bloqueado: o app continua funcionando só em memória
    }
  }, [estado]);

  // A cada 15s: vira o dia? passou a janela de 24h?
  useEffect(() => {
    const t = setInterval(() => {
      const h = hojeISO();
      setHoje((atual) => (atual === h ? atual : h));
      setEstado((e) => (e && !estadoValido(e) ? estadoInicial(h) : e));
    }, 15000);
    return () => clearInterval(t);
  }, []);

  if (!estado) return <p className="text-neutral-400">Carregando…</p>;

  // Roda a regra; se deu certo, troca o estado. Sempre devolve o resultado para a tela.
  const rodar = (regra) => (dados) => {
    const resultado = regra(estado, dados, hoje);
    if (!resultado.erro) setEstado(resultado.estado);
    return resultado;
  };

  const valor = {
    ...estado,
    hoje,
    expiraEm: estado.iniciadoEm + TTL_MS,
    reiniciar: () => setEstado(estadoInicial(hoje)),
    criarProduto: rodar(criarProduto),
    editarProduto: rodar(editarProduto),
    alternarProduto: rodar(alternarProduto),
    criarPessoa: rodar(criarPessoa),
    editarPessoa: rodar(editarPessoa),
    criarVenda: rodar(criarVenda),
    estornarVenda: rodar(estornarVenda),
    registrarPagamento: rodar(registrarPagamento),
  };

  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>;
}

export function useLoja() {
  const valor = useContext(Contexto);
  if (!valor) throw new Error("useLoja precisa estar dentro de <LojaProvider>");
  return valor;
}
