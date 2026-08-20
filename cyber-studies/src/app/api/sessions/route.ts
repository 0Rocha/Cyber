import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isTopicUnlocked } from "@/lib/queries";

export async function GET() {
  try {
    const session = await prisma.studySession.findFirst({
      where: { status: "in_progress" },
      orderBy: { startedAt: "desc" },
      include: {
        topic: { select: { id: true, title: true } },
      },
    });
    return NextResponse.json({ session });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Erro ao ler a sessão." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { topicId?: string };
    if (!body.topicId) {
      return NextResponse.json({ error: "Tópico obrigatório." }, { status: 400 });
    }

    if (!(await isTopicUnlocked(body.topicId))) {
      return NextResponse.json(
        { error: "Conclua o módulo anterior antes de estudar este tópico." },
        { status: 403 },
      );
    }

    const open = await prisma.studySession.findFirst({
      where: { status: "in_progress" },
    });
    if (open) {
      return NextResponse.json(
        { error: "Já existe uma sessão em andamento. Encerre-a antes de iniciar outra." },
        { status: 409 },
      );
    }

    const topic = await prisma.topic.findUnique({ where: { id: body.topicId } });
    if (!topic) {
      return NextResponse.json({ error: "Tópico não encontrado." }, { status: 404 });
    }

    const session = await prisma.$transaction(async (tx) => {
      if (topic.status === "pending") {
        await tx.topic.update({
          where: { id: topic.id },
          data: { status: "in_progress" },
        });
      }
      return tx.studySession.create({
        data: {
          topicId: topic.id,
          startedAt: new Date(),
          status: "in_progress",
        },
      });
    });

    return NextResponse.json({ session });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Erro ao iniciar a sessão." }, { status: 500 });
  }
}
