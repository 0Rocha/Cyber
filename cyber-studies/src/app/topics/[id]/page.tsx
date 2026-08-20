import Link from "next/link";
import { notFound } from "next/navigation";
import { Checklist } from "@/components/Checklist";
import { NotesPanel } from "@/components/NotesPanel";
import { StatusDot } from "@/components/StatusDot";
import { StudySessionPanel } from "@/components/StudySessionPanel";
import { isTopicUnlocked } from "@/lib/queries";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

type Params = { params: Promise<{ id: string }> };

function parseList(value: string | null): string[] {
  if (!value) return [];
  try {
    const parsed = JSON.parse(value) as unknown;
    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch {
    return [];
  }
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  if (!children) return null;
  return (
    <section className="space-y-3">
      <h2 className="text-sm font-medium">{title}</h2>
      <div className="max-w-3xl text-sm leading-6">{children}</div>
    </section>
  );
}

export default async function TopicPage({ params }: Params) {
  const { id } = await params;
  const topic = await prisma.topic.findUnique({
    where: { id },
    include: {
      module: {
        include: {
          resources: { orderBy: { name: "asc" } },
          track: true,
        },
      },
      checks: { orderBy: { sortOrder: "asc" } },
      notes: { orderBy: { updatedAt: "desc" } },
      sessions: {
        where: { status: "in_progress" },
        orderBy: { startedAt: "desc" },
        take: 1,
      },
    },
  });

  if (!topic) {
    notFound();
  }

  const unlocked = await isTopicUnlocked(topic.id);
  const needToKnow = parseList(topic.needToKnow);
  const projectSteps = parseList(topic.projectSteps);
  const doneWhen = parseList(topic.projectDoneWhen);
  const labs = topic.module.resources.filter((item) => item.kind === "lab");
  const tools = topic.module.resources.filter((item) => item.kind === "tool");
  const openSession = topic.sessions[0]
    ? {
        id: topic.sessions[0].id,
        startedAt: topic.sessions[0].startedAt.toISOString(),
        status: topic.sessions[0].status,
      }
    : null;

  if (!unlocked) {
    return (
      <article className="space-y-6">
        <h1 className="text-3xl tracking-tight">{topic.title}</h1>
        <p className="text-sm text-[var(--muted)]">
          Este tópico está bloqueado. Conclua o módulo anterior em{" "}
          <Link href="/plan" className="text-[var(--accent)]">
            Plano
          </Link>{" "}
          para liberar a progressão.
        </p>
      </article>
    );
  }

  return (
    <article className="space-y-10">
      <header>
        <p className="text-xs uppercase tracking-wide text-[var(--muted)]">
          {topic.module.track.title} ·{" "}
          <Link href="/plan" className="hover:text-[var(--text)]">
            {topic.module.title}
          </Link>
          {topic.kind === "project" ? " · Projeto" : ""}
        </p>
        <div className="mt-2 flex flex-wrap items-end justify-between gap-4">
          <h1 className="max-w-3xl text-3xl tracking-tight">{topic.title}</h1>
          <StatusDot status={topic.status} />
        </div>
        <p className="mt-3 text-sm text-[var(--muted)]">
          Tempo estimado {topic.estimatedMinutes} min · Semanas {topic.module.weeks}
        </p>
      </header>

      <StudySessionPanel
        topicId={topic.id}
        topicStatus={topic.status}
        estimatedMinutes={topic.estimatedMinutes}
        openSession={openSession}
      />

      <Section title="1. Conceito">
        <p>{topic.what}</p>
      </Section>

      <Section title="2. Explicação simples / por que importa">
        <p>{topic.why}</p>
      </Section>

      {topic.example ? (
        <Section title="3. Exemplo">
          <p className="whitespace-pre-wrap">{topic.example}</p>
        </Section>
      ) : null}

      {topic.demo ? (
        <Section title="4. Demonstração">
          <p className="whitespace-pre-wrap">{topic.demo}</p>
        </Section>
      ) : null}

      <Section title="5. Exercício">
        <p className="whitespace-pre-wrap">{topic.practice}</p>
      </Section>

      {topic.challenge ? (
        <Section title="6. Desafio prático">
          <p className="whitespace-pre-wrap">{topic.challenge}</p>
        </Section>
      ) : null}

      <Section title="Objetivo">
        <p className="whitespace-pre-wrap">{topic.objective}</p>
      </Section>

      {needToKnow.length > 0 ? (
        <Section title="O que preciso saber">
          <ul className="list-disc space-y-1 pl-5">
            {needToKnow.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </Section>
      ) : null}

      {topic.kind === "project" ? (
        <section className="space-y-3">
          <h2 className="text-sm font-medium">Projeto</h2>
          {projectSteps.length > 0 ? (
            <ol className="max-w-3xl list-decimal space-y-1 pl-5 text-sm leading-6">
              {projectSteps.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ol>
          ) : null}
          {doneWhen.length > 0 ? (
            <div>
              <p className="text-xs uppercase tracking-wide text-[var(--muted)]">
                Critérios de conclusão
              </p>
              <ul className="mt-2 max-w-3xl list-disc space-y-1 pl-5 text-sm leading-6">
                {doneWhen.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          ) : null}
        </section>
      ) : null}

      <section className="space-y-3">
        <h2 className="text-sm font-medium">7. Revisão (checklist)</h2>
        {topic.reviewHints ? (
          <p className="max-w-3xl text-sm text-[var(--muted)]">{topic.reviewHints}</p>
        ) : null}
        <Checklist topicId={topic.id} checks={topic.checks} />
      </section>

      <section className="space-y-3">
        <h2 className="text-sm font-medium">Recursos do módulo</h2>
        {labs.length + tools.length === 0 ? (
          <p className="text-sm text-[var(--muted)]">Nenhum recurso extra neste módulo.</p>
        ) : (
          <ul className="max-w-3xl space-y-3 text-sm">
            {labs.map((lab) => (
              <li key={lab.id}>
                <span className="text-xs text-[var(--muted)]">Lab · </span>
                {lab.name}
                <p className="text-[var(--muted)]">{lab.detail}</p>
              </li>
            ))}
            {tools.map((tool) => (
              <li key={tool.id}>
                <span className="text-xs text-[var(--muted)]">Ferramenta · </span>
                {tool.name}
                <p className="text-[var(--muted)]">{tool.detail}</p>
              </li>
            ))}
          </ul>
        )}
      </section>

      <NotesPanel
        topicId={topic.id}
        notes={topic.notes.map((note) => ({
          id: note.id,
          body: note.body,
          updatedAt: note.updatedAt.toISOString(),
        }))}
      />
    </article>
  );
}
