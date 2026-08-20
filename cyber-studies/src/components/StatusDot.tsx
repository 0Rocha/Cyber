import type { TopicStatus } from "@/lib/progress";
import { statusLabel } from "@/lib/progress";

const TONE: Record<string, string> = {
  pending: "bg-[var(--muted)]",
  not_started: "bg-[var(--muted)]",
  locked: "bg-[var(--muted)]",
  in_progress: "bg-[var(--accent)]",
  completed: "bg-[var(--ok)]",
};

export function StatusDot({ status }: { status: TopicStatus | string }) {
  return (
    <span className="inline-flex items-center gap-2 text-xs text-[var(--muted)]">
      <span className={`size-1.5 rounded-full ${TONE[status] ?? TONE.pending}`} />
      {statusLabel(status)}
    </span>
  );
}
