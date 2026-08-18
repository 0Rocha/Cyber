import Link from "next/link";

export default function NotFound() {
  return (
    <div className="space-y-3">
      <h1 className="text-2xl">Tópico não encontrado</h1>
      <p className="text-sm text-[var(--muted)]">Este item não existe no plano.</p>
      <Link href="/plan" className="text-sm text-[var(--accent)]">
        Voltar ao plano
      </Link>
    </div>
  );
}
