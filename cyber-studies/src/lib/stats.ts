import { prisma } from "@/lib/prisma";
import { XP_SESSION, XP_TOPIC, nextStreak, toLocalDateKey } from "@/lib/progress";

async function resolveTrackIdFromTopic(topicId: string): Promise<string | null> {
  const topic = await prisma.topic.findUnique({
    where: { id: topicId },
    include: { module: { select: { trackId: true } } },
  });
  return topic?.module.trackId ?? null;
}

export async function awardSessionXp(durationSec: number, topicId: string) {
  if (durationSec < 60) return;
  const trackId = await resolveTrackIdFromTopic(topicId);
  if (!trackId) return;

  const today = toLocalDateKey(new Date());
  const stats = await prisma.userStats.upsert({
    where: { id: trackId },
    update: {},
    create: { id: trackId, trackId },
  });
  const streak = nextStreak(stats.lastStudyDate, today, stats.streak);
  await prisma.userStats.update({
    where: { id: trackId },
    data: {
      xp: { increment: XP_SESSION },
      streak,
      lastStudyDate: today,
    },
  });
}

export async function awardTopicXp(topicId: string) {
  const trackId = await resolveTrackIdFromTopic(topicId);
  if (!trackId) return;
  await prisma.userStats.upsert({
    where: { id: trackId },
    update: { xp: { increment: XP_TOPIC } },
    create: { id: trackId, trackId, xp: XP_TOPIC },
  });
}
