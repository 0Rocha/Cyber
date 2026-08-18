import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { topicId?: string; body?: string };
    if (!body.topicId || typeof body.body !== "string" || body.body.trim().length === 0) {
      return NextResponse.json({ error: "Escreva uma anotação." }, { status: 400 });
    }

    const topic = await prisma.topic.findUnique({ where: { id: body.topicId } });
    if (!topic) {
      return NextResponse.json({ error: "Tópico não encontrado." }, { status: 404 });
    }

    const note = await prisma.note.create({
      data: {
        topicId: body.topicId,
        body: body.body.trim(),
      },
    });

    return NextResponse.json({ note });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Erro ao criar anotação." }, { status: 500 });
  }
}
