import Link from "next/link";
import Nav from "./components/Nav";
import { LojaProvider } from "./context/LojaContext";

// Layout com sidebar (o login fica fora, no grupo (auth), sem sidebar)
export default function AppLayout({ children }) {
  return (
    <div className="flex min-h-screen">
      <aside className="flex w-64 shrink-0 flex-col border-r border-neutral-800 bg-neutral-950 p-5 text-neutral-100">
        <Link className="mb-8 block text-lg font-bold" href="/">
          Trotador
        </Link>
        <Nav />
        <Link
          className="mt-auto block rounded-md px-3 py-2 text-sm text-neutral-400 hover:bg-neutral-800"
          href="/login"
        >
          Sair
        </Link>
      </aside>
      <main className="min-w-0 flex-1 p-6">
        <LojaProvider>{children}</LojaProvider>
      </main>
    </div>
  );
}
