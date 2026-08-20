import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isTopicUnlocked } from "@/lib/queries";
import { awardTopicXp } from "@/lib/stats";

type Params = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, { params }: Params) {
  try {
    const { id } = await params;
    const body = (await request.json()) as { status?: string };
    const status = body.status;
    if (!status || !["pending", "in_progress", "completed"].includes(status)) {
      return NextResponse.json({ error: "Status inválido." }, { status: 400 });
    }

    const current = await prisma.topic.findUnique({ where: { id } });
    if (!current) {
      return NextResponse.json({ error: "Tópico não encontrado." }, { status: 404 });
    }

    if (!(await isTopicUnlocked(id))) {
      return NextResponse.json(
        { error: "Conclua o módulo anterior antes de avançar." },
        { status: 403 },
      );
    }

    const topic = await prisma.topic.update({
      where: { id },
      data: { status },
    });

    if (status === "completed" && current.status !== "completed") {
      await awardTopicXp(id);
    }

    return NextResponse.json({ topic });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Erro ao atualizar o tópico." }, { status: 500 });
  }
}
