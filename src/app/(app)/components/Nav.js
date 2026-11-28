"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  ["/", "Visão geral"],
  ["/vendas/nova", "Nova venda"],
  ["/vendas", "Vendas"],
  ["/produtos", "Produtos"],
  ["/pessoas", "Pessoas"],
  ["/fiado", "Fiado"],
];

export default function Nav() {
  const pathname = usePathname();

  // O link mais específico que bate com a rota atual fica destacado
  const casa = (href) => (href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(href + "/"));
  const ativo = links.filter(([href]) => casa(href)).sort((a, b) => b[0].length - a[0].length)[0]?.[0];

  return (
    <nav aria-label="Navegação principal" className="space-y-1">
      {links.map(([href, texto]) => (
        <Link
          key={href}
          href={href}
          className={`block rounded-md px-3 py-2 text-sm hover:bg-neutral-800 ${
            ativo === href ? "bg-neutral-800 font-semibold" : ""
          }`}
        >
          {texto}
        </Link>
      ))}
    </nav>
  );
}
