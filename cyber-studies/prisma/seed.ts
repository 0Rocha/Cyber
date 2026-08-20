import { PrismaClient } from "@prisma/client";
import { readFileSync } from "node:fs";
import path from "node:path";

const prisma = new PrismaClient();

type CheckItem = { key: string; label: string };

type CurriculumFile = {
  track: {
    id: string;
    slug: string;
    title: string;
    description: string;
    sortOrder: number;
  };
  checkItems: CheckItem[];
  modules: {
    id: string;
    sortOrder: number;
    title: string;
    description: string;
    weeks: string;
    hours: number;
    prerequisiteModuleId: string | null;
  }[];
  topics: {
    id: string;
    moduleId: string;
    sortOrder: number;
    kind: string;
    title: string;
    what: string;
    why: string;
    example?: string;
    demo?: string;
    practice: string;
    challenge?: string;
    reviewHints?: string;
    needToKnow: string[];
    objective: string;
    estimatedMinutes: number;
    projectGoal?: string;
    projectRequirements?: string[];
    projectSteps?: string[];
    projectExpected?: string;
    projectDoneWhen?: string[];
  }[];
  labs?: { moduleId: string; name: string; detail: string }[];
};

async function seedCurriculum(fileName: string) {
  const file = path.join(process.cwd(), "data", fileName);
  const curriculum = JSON.parse(readFileSync(file, "utf8")) as CurriculumFile;

  await prisma.track.upsert({
    where: { id: curriculum.track.id },
    update: {
      slug: curriculum.track.slug,
      title: curriculum.track.title,
      description: curriculum.track.description,
      sortOrder: curriculum.track.sortOrder,
    },
    create: curriculum.track,
  });

  await prisma.userStats.upsert({
    where: { id: curriculum.track.id },
    update: {},
    create: {
      id: curriculum.track.id,
      trackId: curriculum.track.id,
      xp: 0,
      streak: 0,
    },
  });

  // First pass: modules without prereq link (avoid FK order issues)
  for (const module of curriculum.modules) {
    await prisma.module.upsert({
      where: { id: module.id },
      update: {
        trackId: curriculum.track.id,
        sortOrder: module.sortOrder,
        title: module.title,
        description: module.description,
        weeks: module.weeks,
        hours: module.hours,
        prerequisiteModuleId: null,
      },
      create: {
        id: module.id,
        trackId: curriculum.track.id,
        sortOrder: module.sortOrder,
        title: module.title,
        description: module.description,
        weeks: module.weeks,
        hours: module.hours,
        prerequisiteModuleId: null,
      },
    });
  }

  for (const module of curriculum.modules) {
    if (module.prerequisiteModuleId) {
      await prisma.module.update({
        where: { id: module.id },
        data: { prerequisiteModuleId: module.prerequisiteModuleId },
      });
    }
  }

  for (const topic of curriculum.topics) {
    await prisma.topic.upsert({
      where: { id: topic.id },
      update: {
        moduleId: topic.moduleId,
        sortOrder: topic.sortOrder,
        kind: topic.kind,
        title: topic.title,
        what: topic.what,
        why: topic.why,
        example: topic.example ?? "",
        demo: topic.demo ?? "",
        practice: topic.practice,
        challenge: topic.challenge ?? "",
        reviewHints: topic.reviewHints ?? "",
        needToKnow: JSON.stringify(topic.needToKnow ?? []),
        objective: topic.objective,
        estimatedMinutes: topic.estimatedMinutes,
        projectGoal: topic.projectGoal ?? null,
        projectRequirements: topic.projectRequirements
          ? JSON.stringify(topic.projectRequirements)
          : null,
        projectSteps: topic.projectSteps ? JSON.stringify(topic.projectSteps) : null,
        projectExpected: topic.projectExpected ?? null,
        projectDoneWhen: topic.projectDoneWhen
          ? JSON.stringify(topic.projectDoneWhen)
          : null,
      },
      create: {
        id: topic.id,
        moduleId: topic.moduleId,
        sortOrder: topic.sortOrder,
        kind: topic.kind,
        title: topic.title,
        what: topic.what,
        why: topic.why,
        example: topic.example ?? "",
        demo: topic.demo ?? "",
        practice: topic.practice,
        challenge: topic.challenge ?? "",
        reviewHints: topic.reviewHints ?? "",
        needToKnow: JSON.stringify(topic.needToKnow ?? []),
        objective: topic.objective,
        estimatedMinutes: topic.estimatedMinutes,
        projectGoal: topic.projectGoal ?? null,
        projectRequirements: topic.projectRequirements
          ? JSON.stringify(topic.projectRequirements)
          : null,
        projectSteps: topic.projectSteps ? JSON.stringify(topic.projectSteps) : null,
        projectExpected: topic.projectExpected ?? null,
        projectDoneWhen: topic.projectDoneWhen
          ? JSON.stringify(topic.projectDoneWhen)
          : null,
        checks: {
          create: curriculum.checkItems.map((item, index) => ({
            key: item.key,
            label: item.label,
            sortOrder: index,
          })),
        },
      },
    });

    const existingChecks = await prisma.topicCheck.count({ where: { topicId: topic.id } });
    if (existingChecks === 0) {
      await prisma.topicCheck.createMany({
        data: curriculum.checkItems.map((item, index) => ({
          topicId: topic.id,
          key: item.key,
          label: item.label,
          sortOrder: index,
        })),
      });
    }
  }

  if (curriculum.labs) {
    for (const lab of curriculum.labs) {
      const exists = await prisma.resource.findFirst({
        where: { moduleId: lab.moduleId, kind: "lab", name: lab.name },
      });
      if (!exists) {
        await prisma.resource.create({
          data: {
            moduleId: lab.moduleId,
            kind: "lab",
            name: lab.name,
            detail: lab.detail,
          },
        });
      }
    }
  }

  console.log(`Seeded track ${curriculum.track.slug}: ${curriculum.modules.length} modules, ${curriculum.topics.length} topics`);
}

async function main() {
  if (process.env.RESET === "1") {
    await prisma.note.deleteMany();
    await prisma.studySession.deleteMany();
    await prisma.topicCheck.deleteMany();
    await prisma.resource.deleteMany();
    await prisma.topic.deleteMany();
    await prisma.module.deleteMany();
    await prisma.userStats.deleteMany();
    await prisma.track.deleteMany();
  }

  await seedCurriculum("curriculum-cyber.json");
  await seedCurriculum("curriculum-programming.json");
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
