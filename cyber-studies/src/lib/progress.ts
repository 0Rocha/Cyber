export type TopicStatus = "pending" | "in_progress" | "completed";

export type TopicSummary = {
  id: string;
  title: string;
  status: TopicStatus;
  sortOrder: number;
  kind: string;
  estimatedMinutes: number;
  moduleId: string;
  moduleTitle: string;
};

export type ModuleSummary = {
  id: string;
  title: string;
  description: string;
  weeks: string;
  hours: number;
  sortOrder: number;
  prerequisiteModuleId: string | null;
  unlocked: boolean;
  topicCount: number;
  completedCount: number;
  percent: number;
  status: TopicStatus | "not_started" | "locked";
  topics: TopicSummary[];
};

const XP_SESSION = 10;
const XP_TOPIC = 50;

export { XP_SESSION, XP_TOPIC };

export function moduleStatus(
  completedCount: number,
  topicCount: number,
  hasInProgress: boolean,
  unlocked: boolean,
): TopicStatus | "not_started" | "locked" {
  if (!unlocked) return "locked";
  if (topicCount === 0) return "not_started";
  if (completedCount === topicCount) return "completed";
  if (hasInProgress || completedCount > 0) return "in_progress";
  return "pending";
}

export function isModuleComplete(module: ModuleSummary): boolean {
  return module.topicCount > 0 && module.completedCount === module.topicCount;
}

export function withUnlockFlags(modules: ModuleSummary[]): ModuleSummary[] {
  const ordered = [...modules].sort((a, b) => a.sortOrder - b.sortOrder);
  const byId = new Map(ordered.map((item) => [item.id, item]));

  return ordered.map((item) => {
    let unlocked = true;
    if (item.prerequisiteModuleId) {
      const prereq = byId.get(item.prerequisiteModuleId);
      unlocked = Boolean(prereq && isModuleComplete(prereq));
    }
    const status = moduleStatus(
      item.completedCount,
      item.topicCount,
      item.topics.some((topic) => topic.status === "in_progress"),
      unlocked,
    );
    return { ...item, unlocked, status };
  });
}

export function pickNextTopic(modules: ModuleSummary[]): TopicSummary | null {
  const ordered = withUnlockFlags(modules).sort((a, b) => a.sortOrder - b.sortOrder);
  for (const currentModule of ordered) {
    if (!currentModule.unlocked) continue;
    const topics = [...currentModule.topics].sort((a, b) => a.sortOrder - b.sortOrder);
    const next = topics.find((topic) => topic.status !== "completed");
    if (next) return next;
  }
  return null;
}

export function currentModule(modules: ModuleSummary[]): ModuleSummary | null {
  const flagged = withUnlockFlags(modules);
  const next = pickNextTopic(flagged);
  if (!next) {
    return flagged.at(-1) ?? null;
  }
  return flagged.find((item) => item.id === next.moduleId) ?? null;
}

export function formatDuration(totalSeconds: number): string {
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  if (hours === 0) return `${minutes} min`;
  if (minutes === 0) return `${hours}h`;
  return `${hours}h ${minutes}min`;
}

export function formatHours(totalSeconds: number): string {
  const hours = totalSeconds / 3600;
  if (hours < 10) return `${hours.toFixed(1)}h`;
  return `${Math.round(hours)}h`;
}

export function toLocalDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function nextStreak(lastStudyDate: string | null, today: string, previous: number): number {
  if (lastStudyDate === today) return Math.max(previous, 1);
  if (!lastStudyDate) return 1;
  const last = new Date(`${lastStudyDate}T00:00:00`);
  const now = new Date(`${today}T00:00:00`);
  const diffDays = Math.round((now.getTime() - last.getTime()) / 86_400_000);
  if (diffDays === 1) return previous + 1;
  return 1;
}

export function statusLabel(status: string): string {
  if (status === "completed") return "Concluído";
  if (status === "in_progress") return "Em andamento";
  if (status === "not_started") return "Não iniciado";
  if (status === "locked") return "Bloqueado";
  return "Pendente";
}
