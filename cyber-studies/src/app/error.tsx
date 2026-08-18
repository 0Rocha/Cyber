"use client";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl">Algo deu errado</h1>
      <p className="text-sm text-[var(--muted)]">
        {error.message || "Não foi possível carregar esta página."}
      </p>
      <button
        type="button"
        onClick={reset}
        className="rounded-md border border-[var(--line)] px-3 py-1.5 text-sm"
      >
        Tentar de novo
      </button>
    </div>
  );
}
