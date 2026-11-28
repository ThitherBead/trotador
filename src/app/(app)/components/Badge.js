const tons = {
  verde: "bg-green-900 text-green-300",
  vermelho: "bg-red-900 text-red-300",
  amarelo: "bg-yellow-900 text-yellow-300",
  cinza: "bg-neutral-600 text-neutral-200",
};

export default function Badge({ tom = "cinza", children }) {
  return (
    <span className={`inline-block rounded-full px-2 py-0.5 text-xs font-semibold ${tons[tom]}`}>
      {children}
    </span>
  );
}
