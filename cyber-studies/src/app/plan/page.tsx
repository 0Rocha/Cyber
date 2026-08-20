import Link from "next/link";
import { ProgressBar } from "@/components/ProgressBar";
import { StatusDot } from "@/components/StatusDot";
import { getPlanModules } from "@/lib/queries";
import { getActiveTrackSlug } from "@/lib/track";

export const dynamic = "force-dynamic";

export default async function PlanPage() {
  const track = await getActiveTrackSlug();
  const modules = await getPlanModules(track);
  const trackLabel = track === "cyber" ? "Cybersecurity" : "Programação";

  return (
    <div className="space-y-10">
      <header>
        <h1 className="text-2xl tracking-tight">Plano — {trackLabel}</h1>
        <p className="mt-2 max-w-2xl text-sm text-[var(--muted)]">
          Progressão obrigatória: cada módulo só libera quando o anterior estiver 100% concluído.
          Prefira profundidade a quantidade.
        </p>
      </header>

      {modules.length === 0 ? (
        <p className="text-sm text-[var(--muted)]">
          Nenhum módulo carregado. Rode o seed do banco.
        </p>
      ) : (
        modules.map((item) => (
          <section
            key={item.id}
            className={`border-t border-[var(--line)] pt-6 ${item.unlocked ? "" : "opacity-55"}`}
          >
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="max-w-2xl">
                <p className="text-xs text-[var(--muted)]">
                  Semanas {item.weeks} · {item.hours}h
                  {!item.unlocked ? " · Conclua o módulo anterior" : ""}
                </p>
                <h2 className="mt-1 text-xl">{item.title}</h2>
                <p className="mt-2 text-sm text-[var(--muted)]">{item.description}</p>
              </div>
              <div className="w-40">
                <StatusDot status={item.status} />
                <div className="mt-2">
                  <ProgressBar value={item.percent} label={`${item.percent}%`} />
                </div>
                <p className="mt-1 text-xs text-[var(--muted)]">
                  {item.completedCount}/{item.topicCount} tópicos
                </p>
              </div>
            </div>
            <ul className="mt-5">
              {item.topics.map((topic) => (
                <li key={topic.id}>
                  {item.unlocked ? (
                    <Link
                      href={`/topics/${topic.id}`}
                      className="flex items-center justify-between gap-4 border-b border-[var(--line)] py-3 text-sm transition-colors hover:text-[var(--accent)]"
                    >
                      <span>
                        {topic.title}
                        {topic.kind === "project" ? (
                          <span className="ml-2 text-xs text-[var(--muted)]">Projeto</span>
                        ) : null}
                      </span>
                      <StatusDot status={topic.status} />
                    </Link>
                  ) : (
                    <div className="flex items-center justify-between gap-4 border-b border-[var(--line)] py-3 text-sm text-[var(--muted)]">
                      <span>
                        {topic.title}
                        {topic.kind === "project" ? (
                          <span className="ml-2 text-xs">Projeto</span>
                        ) : null}
                      </span>
                      <StatusDot status="locked" />
                    </div>
                  )}
                </li>
              ))}
            </ul>
          </section>
        ))
      )}
    </div>
  );
}
