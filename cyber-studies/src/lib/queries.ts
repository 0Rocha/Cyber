import { prisma } from "@/lib/prisma";
import {
  currentModule,
  moduleStatus,
  pickNextTopic,
  type ModuleSummary,
  type TopicStatus,
} from "@/lib/progress";

export async function getPlanModules(): Promise<ModuleSummary[]> {
  const modules = await prisma.module.findMany({
    orderBy: { sortOrder: "asc" },
    include: {
      topics: {
        orderBy: { sortOrder: "asc" },
        select: {
          id: true,
          title: true,
          status: true,
          sortOrder: true,
          kind: true,
          estimatedMinutes: true,
          moduleId: true,
        },
      },
    },
  });

  return modules.map((item) => {
    const completedCount = item.topics.filter((topic) => topic.status === "completed").length;
    const hasInProgress = item.topics.some((topic) => topic.status === "in_progress");
    return {
      id: item.id,
      title: item.title,
      description: item.description,
      weeks: item.weeks,
      hours: item.hours,
      sortOrder: item.sortOrder,
      topicCount: item.topics.length,
      completedCount,
      percent:
        item.topics.length === 0
          ? 0
          : Math.round((completedCount / item.topics.length) * 100),
      status: moduleStatus(completedCount, item.topics.length, hasInProgress),
      topics: item.topics.map((topic) => ({
        ...topic,
        status: topic.status as TopicStatus,
        moduleTitle: item.title,
      })),
    };
  });
}

export async function getDashboardData() {
  const [modules, sessions, stats, openSession] = await Promise.all([
    getPlanModules(),
    prisma.studySession.findMany({
      where: { status: "completed" },
      orderBy: { startedAt: "desc" },
      take: 8,
      include: {
        topic: {
          select: {
            title: true,
            module: { select: { title: true } },
          },
        },
      },
    }),
    prisma.userStats.findUnique({ where: { id: "local" } }),
    prisma.studySession.findFirst({
      where: { status: "in_progress" },
      orderBy: { startedAt: "desc" },
      include: {
        topic: {
          select: { id: true, title: true, module: { select: { title: true } } },
        },
      },
    }),
  ]);

  const allTopics = modules.flatMap((item) => item.topics);
  const completedCount = allTopics.filter((topic) => topic.status === "completed").length;
  const pendingCount = allTopics.length - completedCount;
  const percent =
    allTopics.length === 0 ? 0 : Math.round((completedCount / allTopics.length) * 100);
  const nextTopic = pickNextTopic(modules);
  const activeModule = currentModule(modules);

  const durationAgg = await prisma.studySession.aggregate({
    where: { status: "completed" },
    _sum: { durationSec: true },
  });

  return {
    percent,
    completedCount,
    pendingCount,
    totalTopics: allTopics.length,
    studiedSeconds: durationAgg._sum.durationSec ?? 0,
    streak: stats?.streak ?? 0,
    xp: stats?.xp ?? 0,
    currentModule: activeModule,
    nextTopic,
    recentSessions: sessions,
    openSession,
  };
}
