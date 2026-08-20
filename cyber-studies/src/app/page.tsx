import Link from "next/link";
import { ContinueLink } from "@/components/ContinueLink";
import { formatDuration, formatHours } from "@/lib/progress";
import { getDashboardData } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const data = await getDashboardData();
  const nextHref = data.nextTopic ? `/topics/${data.nextTopic.id}` : "/plan";

  return (
    <div className="space-y-12">
      <section>
        <p className="text-xs uppercase tracking-wide text-[var(--muted)]">
          {data.track?.title ?? "Trilha"} · Progresso
        </p>
        <h1 className="mt-2 font-mono text-6xl tracking-tight">{data.percent}%</h1>
        <p className="mt-3 max-w-xl text-sm text-[var(--muted)]">
          {data.completedCount} concluídos · {data.pendingCount} pendentes · {data.totalTopics}{" "}
          tópicos
        </p>
      </section>

      <section className="grid grid-cols-2 gap-x-8 gap-y-6 sm:grid-cols-4">
        <Metric label="Horas estudadas" value={formatHours(data.studiedSeconds)} />
        <Metric label="Sequência" value={`${data.streak} dias`} />
        <Metric label="XP" value={String(data.xp)} />
        <Metric
          label="Módulo atual"
          value={data.currentModule?.title ?? "—"}
        />
      </section>

      <section className="border-t border-[var(--line)] pt-8">
        <p className="text-xs uppercase tracking-wide text-[var(--muted)]">Próxima atividade</p>
        {data.nextTopic ? (
          <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl tracking-tight">{data.nextTopic.title}</h2>
              <p className="mt-1 text-sm text-[var(--muted)]">
                {data.nextTopic.moduleTitle}
                {data.nextTopic.kind === "project" ? " · Projeto" : ""}
              </p>
            </div>
            <ContinueLink href={nextHref} label="Continuar estudando" />
          </div>
        ) : (
          <p className="mt-3 text-sm text-[var(--muted)]">
            Plano concluído. Revise o histórico ou volte a um tópico no plano.
          </p>
        )}
        {data.openSession ? (
          <p className="mt-4 text-sm text-[var(--muted)]">
            Sessão aberta em{" "}
            <Link href={`/topics/${data.openSession.topic.id}`} className="text-[var(--accent)]">
              {data.openSession.topic.title}
            </Link>
            .
          </p>
        ) : null}
      </section>

      <section className="border-t border-[var(--line)] pt-8">
        <div className="flex items-baseline justify-between">
          <h2 className="text-sm font-medium">Sessões recentes</h2>
          <Link href="/history" className="text-sm text-[var(--muted)] hover:text-[var(--text)]">
            Ver histórico
          </Link>
        </div>
        {data.recentSessions.length === 0 ? (
          <p className="mt-4 text-sm text-[var(--muted)]">
            Nenhuma sessão ainda. Comece pelo tópico recomendado.
          </p>
        ) : (
          <ul className="mt-4 divide-y divide-[var(--line)]">
            {data.recentSessions.map((session) => (
              <li key={session.id} className="flex items-center justify-between gap-4 py-3 text-sm">
                <div className="min-w-0">
                  <p className="truncate">
                    {session.topic.module.title} — {session.topic.title}
                  </p>
                  <p className="mt-0.5 font-mono text-xs text-[var(--muted)]">
                    {session.startedAt.toLocaleDateString("pt-BR")}
                    {" · "}
                    {session.startedAt.toLocaleTimeString("pt-BR", {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </p>
                </div>
                <span className="shrink-0 font-mono text-[var(--muted)]">
                  {formatDuration(session.durationSec ?? 0)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs text-[var(--muted)]">{label}</p>
      <p className="mt-1 text-lg leading-snug">{value}</p>
    </div>
  );
}
