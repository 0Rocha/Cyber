import { PrismaClient } from "@prisma/client";
import { readFileSync } from "node:fs";
import path from "node:path";

const prisma = new PrismaClient();

type Curriculum = {
  checkItems: { key: string; label: string }[];
  modules: {
    id: string;
    sortOrder: number;
    title: string;
    description: string;
    weeks: string;
    hours: number;
  }[];
  topics: CurriculumTopic[];
  projects: CurriculumTopic[];
  tools: {
    phase: string;
    name: string;
    serves: string;
    when: string;
    inside: string;
    need: string;
    example: string;
    watch: string;
  }[];
  labs: { phase: number; name: string; detail: string }[];
  exams: {
    phase: number;
    mc: { q: string; options: string[]; answer: string }[];
    open: string[];
    practical: string;
    challenge: string;
    reviewIfWrong: string;
  }[];
  weeks: {
    week: number;
    phase: number;
    title: string;
    sessions: { id: string; name: string; plan: string }[];
  }[];
};

type CurriculumTopic = {
  id: string;
  moduleId: string;
  sortOrder: number;
  kind: string;
  title: string;
  what: string;
  why: string;
  needToKnow: string[];
  practice: string;
  objective: string;
  estimatedMinutes: number;
  projectGoal?: string;
  projectRequirements?: string[];
  projectSteps?: string[];
  projectExpected?: string;
  projectDoneWhen?: string[];
};

async function main() {
  const file = path.join(process.cwd(), "data", "curriculum.json");
  const curriculum = JSON.parse(readFileSync(file, "utf8")) as Curriculum;

  const existing = await prisma.module.count();
  if (existing > 0 && process.env.RESET !== "1") {
    console.log("Banco já possui módulos. Use RESET=1 para reseed (apaga progresso).");
    return;
  }

  await prisma.note.deleteMany();
  await prisma.studySession.deleteMany();
  await prisma.topicCheck.deleteMany();
  await prisma.resource.deleteMany();
  await prisma.topic.deleteMany();
  await prisma.module.deleteMany();
  await prisma.userStats.deleteMany();

  for (const module of curriculum.modules) {
    await prisma.module.create({ data: module });
  }

  const allTopics = [...curriculum.topics, ...curriculum.projects];
  for (const topic of allTopics) {
    await prisma.topic.create({
      data: {
        id: topic.id,
        moduleId: topic.moduleId,
        sortOrder: topic.sortOrder,
        kind: topic.kind,
        title: topic.title,
        what: topic.what,
        why: topic.why,
        needToKnow: JSON.stringify(topic.needToKnow),
        practice: topic.practice,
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
  }

  for (const lab of curriculum.labs) {
    await prisma.resource.create({
      data: {
        moduleId: `module-${lab.phase}`,
        kind: "lab",
        name: lab.name,
        detail: lab.detail,
      },
    });
  }

  for (const tool of curriculum.tools) {
    await prisma.resource.create({
      data: {
        moduleId: `module-${tool.phase}`,
        kind: "tool",
        name: tool.name,
        detail: `${tool.serves}. Quando: ${tool.when}. Exemplo seguro: ${tool.example}. Observar: ${tool.watch}.`,
        extra: JSON.stringify(tool),
      },
    });
  }

  for (const exam of curriculum.exams) {
    await prisma.resource.create({
      data: {
        moduleId: `module-${exam.phase}`,
        kind: "exam",
        name: `Avaliação da fase ${exam.phase}`,
        detail: `${exam.practical} Desafio: ${exam.challenge} Se errar: ${exam.reviewIfWrong}`,
        extra: JSON.stringify(exam),
      },
    });
  }

  for (const week of curriculum.weeks) {
    await prisma.resource.create({
      data: {
        moduleId: `module-${week.phase}`,
        kind: "week",
        name: `Semana ${week.week} — ${week.title}`,
        detail: week.sessions.map((session) => `${session.name}: ${session.plan}`).join("\n"),
        extra: JSON.stringify(week),
      },
    });
  }

  await prisma.userStats.create({
    data: { id: "local", xp: 0, streak: 0 },
  });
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
