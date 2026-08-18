import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { formatDuration, formatHours, statusLabel } from "@/lib/progress";

export const dynamic = "force-dynamic";

export default async function HistoryPage() {
  const [sessions, totals] = await Promise.all([
    prisma.studySession.findMany({
      orderBy: { startedAt: "desc" },
      include: {
        topic: {
          select: {
            title: true,
            module: { select: { title: true } },
          },
        },
      },
    }),
    prisma.studySession.aggregate({
      where: { status: "completed" },
      _sum: { durationSec: true },
    }),
  ]);

  const studiedSeconds = totals._sum.durationSec ?? 0;

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl tracking-tight">Histórico</h1>
          <p className="mt-2 text-sm text-[var(--muted)]">Sessões registradas neste plano.</p>
        </div>
        <p className="font-mono text-sm text-[var(--muted)]">
          Total {formatHours(studiedSeconds)}
        </p>
      </header>

      {sessions.length === 0 ? (
        <p className="text-sm text-[var(--muted)]">
          Nenhuma sessão. Abra um tópico e inicie o estudo.
        </p>
      ) : (
        <ul className="divide-y divide-[var(--line)] border-t border-[var(--line)]">
          {sessions.map((session) => (
            <li key={session.id} className="grid grid-cols-[7rem_1fr_auto] items-center gap-4 py-3 text-sm">
              <span className="font-mono text-[var(--muted)]">
                {session.startedAt.toLocaleDateString("pt-BR")}
              </span>
              <div className="min-w-0">
                <p className="truncate">
                  {session.topic.module.title} — {session.topic.title}
                </p>
                <p className="mt-0.5 text-xs text-[var(--muted)]">
                  {session.startedAt.toLocaleTimeString("pt-BR", {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                  {session.endedAt
                    ? `–${session.endedAt.toLocaleTimeString("pt-BR", {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}`
                    : ""}
                  {" · "}
                  {statusLabel(session.status === "completed" ? "completed" : "in_progress")}
                </p>
              </div>
              <span className="font-mono text-[var(--muted)]">
                {session.durationSec ? formatDuration(session.durationSec) : "—"}
              </span>
            </li>
          ))}
        </ul>
      )}

      <Link href="/" className="text-sm text-[var(--muted)] hover:text-[var(--text)]">
        Voltar ao início
      </Link>
    </div>
  );
}
