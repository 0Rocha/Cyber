import { prisma } from "@/lib/prisma";
import {
  currentModule,
  pickNextTopic,
  withUnlockFlags,
  type ModuleSummary,
  type TopicStatus,
} from "@/lib/progress";
import { getActiveTrackSlug, type TrackSlug } from "@/lib/track";

export async function getTracks() {
  return prisma.track.findMany({ orderBy: { sortOrder: "asc" } });
}

export async function getPlanModules(trackSlug?: TrackSlug): Promise<ModuleSummary[]> {
  const slug = trackSlug ?? (await getActiveTrackSlug());
  const track = await prisma.track.findUnique({ where: { slug } });
  if (!track) return [];

  const modules = await prisma.module.findMany({
    where: { trackId: track.id },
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

  const mapped: ModuleSummary[] = modules.map((item) => {
    const completedCount = item.topics.filter((topic) => topic.status === "completed").length;
    return {
      id: item.id,
      title: item.title,
      description: item.description,
      weeks: item.weeks,
      hours: item.hours,
      sortOrder: item.sortOrder,
      prerequisiteModuleId: item.prerequisiteModuleId,
      unlocked: true,
      topicCount: item.topics.length,
      completedCount,
      percent:
        item.topics.length === 0
          ? 0
          : Math.round((completedCount / item.topics.length) * 100),
      status: "pending",
      topics: item.topics.map((topic) => ({
        ...topic,
        status: topic.status as TopicStatus,
        moduleTitle: item.title,
      })),
    };
  });

  return withUnlockFlags(mapped);
}

export async function getDashboardData(trackSlug?: TrackSlug) {
  const slug = trackSlug ?? (await getActiveTrackSlug());
  const track = await prisma.track.findUnique({ where: { slug } });
  const modules = await getPlanModules(slug);

  if (!track) {
    return {
      track: null,
      percent: 0,
      completedCount: 0,
      pendingCount: 0,
      totalTopics: 0,
      studiedSeconds: 0,
      streak: 0,
      xp: 0,
      currentModule: null,
      nextTopic: null,
      recentSessions: [],
      openSession: null,
    };
  }

  const [sessions, stats, openSession, durationAgg] = await Promise.all([
    prisma.studySession.findMany({
      where: {
        status: "completed",
        topic: { module: { trackId: track.id } },
      },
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
    prisma.userStats.findUnique({ where: { id: track.id } }),
    prisma.studySession.findFirst({
      where: {
        status: "in_progress",
        topic: { module: { trackId: track.id } },
      },
      orderBy: { startedAt: "desc" },
      include: {
        topic: {
          select: { id: true, title: true, module: { select: { title: true } } },
        },
      },
    }),
    prisma.studySession.aggregate({
      where: {
        status: "completed",
        topic: { module: { trackId: track.id } },
      },
      _sum: { durationSec: true },
    }),
  ]);

  const allTopics = modules.flatMap((item) => item.topics);
  const completedCount = allTopics.filter((topic) => topic.status === "completed").length;
  const pendingCount = allTopics.length - completedCount;
  const percent =
    allTopics.length === 0 ? 0 : Math.round((completedCount / allTopics.length) * 100);

  return {
    track,
    percent,
    completedCount,
    pendingCount,
    totalTopics: allTopics.length,
    studiedSeconds: durationAgg._sum.durationSec ?? 0,
    streak: stats?.streak ?? 0,
    xp: stats?.xp ?? 0,
    currentModule: currentModule(modules),
    nextTopic: pickNextTopic(modules),
    recentSessions: sessions,
    openSession,
  };
}

export async function isTopicUnlocked(topicId: string): Promise<boolean> {
  const topic = await prisma.topic.findUnique({
    where: { id: topicId },
    include: {
      module: {
        include: { track: true },
      },
    },
  });
  if (!topic) return false;
  const slug = topic.module.track.slug;
  if (slug !== "cyber" && slug !== "programming") return false;
  const modules = await getPlanModules(slug);
  const current = modules.find((item) => item.id === topic.moduleId);
  return Boolean(current?.unlocked);
}
