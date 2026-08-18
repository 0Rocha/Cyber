import { prisma } from "@/lib/prisma";
import { XP_SESSION, XP_TOPIC, nextStreak, toLocalDateKey } from "@/lib/progress";

export async function awardSessionXp(durationSec: number) {
  if (durationSec < 60) {
    return;
  }
  const today = toLocalDateKey(new Date());
  const stats = await prisma.userStats.upsert({
    where: { id: "local" },
    update: {},
    create: { id: "local" },
  });
  const streak = nextStreak(stats.lastStudyDate, today, stats.streak);
  await prisma.userStats.update({
    where: { id: "local" },
    data: {
      xp: { increment: XP_SESSION },
      streak,
      lastStudyDate: today,
    },
  });
}

export async function awardTopicXp() {
  await prisma.userStats.upsert({
    where: { id: "local" },
    update: { xp: { increment: XP_TOPIC } },
    create: { id: "local", xp: XP_TOPIC },
  });
}
