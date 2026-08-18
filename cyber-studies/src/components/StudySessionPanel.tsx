"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState, useTransition } from "react";
import { apiFetch } from "@/lib/api";
import { toast } from "@/components/Toast";

type Session = {
  id: string;
  startedAt: string;
  status: string;
};

function formatElapsed(totalSeconds: number) {
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  if (hours > 0) {
    return `${hours}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
  }
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

export function StudySessionPanel({
  topicId,
  topicStatus,
  estimatedMinutes,
  openSession,
}: {
  topicId: string;
  topicStatus: string;
  estimatedMinutes: number;
  openSession: Session | null;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const sessionForTopic = openSession && openSession.status === "in_progress" ? openSession : null;
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (!sessionForTopic) return;
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [sessionForTopic]);

  const elapsed = useMemo(() => {
    if (!sessionForTopic) return 0;
    return Math.max(
      0,
      Math.floor((now - new Date(sessionForTopic.startedAt).getTime()) / 1000),
    );
  }, [now, sessionForTopic]);

  async function startSession() {
    setError(null);
    try {
      await apiFetch("/api/sessions", {
        method: "POST",
        body: JSON.stringify({ topicId }),
      });
      toast("Sessão iniciada");
      startTransition(() => router.refresh());
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Erro ao iniciar.");
    }
  }

  async function stopSession() {
    if (!sessionForTopic) return;
    setError(null);
    try {
      await apiFetch(`/api/sessions/${sessionForTopic.id}`, { method: "PATCH" });
      toast("Sessão encerrada");
      startTransition(() => router.refresh());
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Erro ao encerrar.");
    }
  }

  async function completeTopic() {
    setError(null);
    try {
      if (sessionForTopic) {
        await apiFetch(`/api/sessions/${sessionForTopic.id}`, { method: "PATCH" });
      }
      await apiFetch(`/api/topics/${topicId}`, {
        method: "PATCH",
        body: JSON.stringify({ status: "completed" }),
      });
      toast("Tópico concluído");
      startTransition(() => router.refresh());
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Erro ao concluir.");
    }
  }

  const busy = pending;
  const startedAtLabel = sessionForTopic
    ? new Date(sessionForTopic.startedAt).toLocaleTimeString("pt-BR", {
        hour: "2-digit",
        minute: "2-digit",
      })
    : null;

  return (
    <section className="border-t border-[var(--line)] pt-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-wide text-[var(--muted)]">Sessão</p>
          {sessionForTopic ? (
            <p className="mt-1 font-mono text-3xl tabular-nums">{formatElapsed(elapsed)}</p>
          ) : (
            <p className="mt-1 text-sm text-[var(--muted)]">
              Tempo estimado: {estimatedMinutes} min
            </p>
          )}
          {startedAtLabel ? (
            <p className="mt-1 text-xs text-[var(--muted)]">Início {startedAtLabel}</p>
          ) : null}
        </div>
        <div className="flex flex-wrap gap-2">
          {sessionForTopic ? (
            <button
              type="button"
              onClick={stopSession}
              disabled={busy}
              className="rounded-md bg-[var(--accent)] px-4 py-2 text-sm font-medium text-[var(--bg)] disabled:opacity-50"
            >
              Encerrar sessão
            </button>
          ) : (
            <button
              type="button"
              onClick={startSession}
              disabled={busy}
              className="rounded-md bg-[var(--accent)] px-4 py-2 text-sm font-medium text-[var(--bg)] disabled:opacity-50"
            >
              Iniciar sessão de estudo
            </button>
          )}
          {topicStatus !== "completed" ? (
            <button
              type="button"
              onClick={completeTopic}
              disabled={busy}
              className="rounded-md border border-[var(--line)] px-4 py-2 text-sm text-[var(--text)] disabled:opacity-50"
            >
              Marcar como concluído
            </button>
          ) : null}
        </div>
      </div>
      {error ? <p className="mt-3 text-sm text-red-400">{error}</p> : null}
    </section>
  );
}
