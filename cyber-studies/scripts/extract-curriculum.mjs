import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";

const canvasPath = path.resolve(
  process.env.USERPROFILE ?? "",
  ".cursor/projects/c-Users-Denis-Bohrer-Desktop-deleted/canvases/cybersecurity-study-plan.canvas.tsx",
);

const source = fs.readFileSync(canvasPath, "utf8");

function extractArray(name) {
  const marker = `const ${name}`;
  const startName = source.indexOf(marker);
  if (startName === -1) {
    throw new Error(`Could not find ${name}`);
  }
  const assign = source.indexOf("= [", startName);
  if (assign === -1) {
    throw new Error(`Could not find assignment for ${name}`);
  }
  const start = assign + 2;
  let depth = 0;
  for (let index = start; index < source.length; index += 1) {
    const char = source[index];
    if (char === "[") depth += 1;
    if (char === "]") {
      depth -= 1;
      if (depth === 0) {
        return source.slice(start, index + 1);
      }
    }
  }
  throw new Error(`Unclosed array ${name}`);
}

function parseArray(name) {
  const literal = extractArray(name);
  return vm.runInNewContext(`(${literal})`);
}

const phases = parseArray("PHASES");
const topics = parseArray("TOPICS");
const weeks = parseArray("WEEKS");
const projects = parseArray("PROJECTS");
const tools = parseArray("TOOLS");
const labs = parseArray("LABS");
const exams = parseArray("EXAMS");

const checkItems = [
  { key: "conceito", label: "Conceito estudado" },
  { key: "exercicio", label: "Exercicio realizado" },
  { key: "lab", label: "Laboratorio realizado" },
  { key: "compreendido", label: "Conceito compreendido (explico com minhas palavras)" },
  { key: "revisao", label: "Revisao realizada" },
];

const curriculum = {
  checkItems,
  modules: phases.map((phase) => ({
    id: `module-${phase.id}`,
    sortOrder: phase.id,
    title: phase.title,
    description: phase.summary,
    weeks: phase.weeks,
    hours: phase.hours,
  })),
  topics: topics.map((topic, index) => ({
    id: topic.id,
    moduleId: `module-${topic.phase}`,
    sortOrder: index + 1,
    kind: "study",
    title: topic.title,
    what: topic.what,
    why: topic.why,
    needToKnow: topic.needToKnow,
    practice: topic.practice,
    objective: topic.objective,
    estimatedMinutes: 60,
  })),
  projects: projects.map((project) => ({
    id: project.id,
    moduleId: `module-${project.phase}`,
    sortOrder: 1000 + project.phase,
    kind: "project",
    title: project.title,
    what: project.goal,
    why: project.expected,
    needToKnow: project.requirements,
    practice: project.steps.join("\n"),
    objective: project.doneWhen.join("\n"),
    estimatedMinutes: 300,
    projectGoal: project.goal,
    projectRequirements: project.requirements,
    projectSteps: project.steps,
    projectExpected: project.expected,
    projectDoneWhen: project.doneWhen,
  })),
  weeks,
  tools,
  labs,
  exams,
};

const outDir = path.resolve("data");
fs.mkdirSync(outDir, { recursive: true });
const outFile = path.join(outDir, "curriculum.json");
fs.writeFileSync(outFile, `${JSON.stringify(curriculum, null, 2)}\n`, "utf8");
console.log(`Wrote ${outFile}`);
console.log(
  `modules=${curriculum.modules.length} topics=${curriculum.topics.length} projects=${curriculum.projects.length}`,
);
