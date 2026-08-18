import Link from "next/link";
import { notFound } from "next/navigation";
import { Checklist } from "@/components/Checklist";
import { NotesPanel } from "@/components/NotesPanel";
import { StatusDot } from "@/components/StatusDot";
import { StudySessionPanel } from "@/components/StudySessionPanel";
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

export default async function TopicPage({ params }: Params) {
  const { id } = await params;
  const topic = await prisma.topic.findUnique({
    where: { id },
    include: {
      module: {
        include: {
          resources: { orderBy: { name: "asc" } },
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

  const needToKnow = parseList(topic.needToKnow);
  const projectSteps = parseList(topic.projectSteps);
  const doneWhen = parseList(topic.projectDoneWhen);
  const labs = topic.module.resources.filter((item) => item.kind === "lab");
  const tools = topic.module.resources.filter((item) => item.kind === "tool");
  const weeks = topic.module.resources.filter((item) => item.kind === "week");
  const exams = topic.module.resources.filter((item) => item.kind === "exam");
  const openSession = topic.sessions[0]
    ? {
        id: topic.sessions[0].id,
        startedAt: topic.sessions[0].startedAt.toISOString(),
        status: topic.sessions[0].status,
      }
    : null;

  return (
    <article className="space-y-10">
      <header>
        <p className="text-xs uppercase tracking-wide text-[var(--muted)]">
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

      <section className="space-y-3">
        <h2 className="text-sm font-medium">O que estudar</h2>
        <p className="max-w-3xl text-sm leading-6">{topic.what}</p>
      </section>

      <section className="space-y-3">
        <h2 className="text-sm font-medium">Por que isso importa</h2>
        <p className="max-w-3xl text-sm leading-6">{topic.why}</p>
      </section>

      <section className="space-y-3">
        <h2 className="text-sm font-medium">Objetivo</h2>
        <p className="max-w-3xl whitespace-pre-wrap text-sm leading-6">{topic.objective}</p>
      </section>

      {needToKnow.length > 0 ? (
        <section className="space-y-3">
          <h2 className="text-sm font-medium">O que preciso saber</h2>
          <ul className="max-w-3xl list-disc space-y-1 pl-5 text-sm leading-6">
            {needToKnow.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>
      ) : null}

      <section className="space-y-3">
        <h2 className="text-sm font-medium">Exercício / prática</h2>
        <p className="max-w-3xl whitespace-pre-wrap text-sm leading-6">{topic.practice}</p>
      </section>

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
        <h2 className="text-sm font-medium">Checklist</h2>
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

      {exams.length > 0 ? (
        <section className="space-y-3">
          <h2 className="text-sm font-medium">Avaliação do módulo</h2>
          {exams.map((exam) => (
            <p key={exam.id} className="max-w-3xl whitespace-pre-wrap text-sm text-[var(--muted)]">
              {exam.detail}
            </p>
          ))}
        </section>
      ) : null}

      {weeks.length > 0 ? (
        <details className="max-w-3xl">
          <summary className="cursor-pointer text-sm font-medium">Cronograma do módulo</summary>
          <ul className="mt-3 space-y-3 text-sm text-[var(--muted)]">
            {weeks.map((week) => (
              <li key={week.id}>
                <p className="text-[var(--text)]">{week.name}</p>
                <p className="whitespace-pre-wrap">{week.detail}</p>
              </li>
            ))}
          </ul>
        </details>
      ) : null}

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
