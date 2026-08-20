import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { awardSessionXp } from "@/lib/stats";

type Params = { params: Promise<{ id: string }> };

export async function PATCH(_request: Request, { params }: Params) {
  try {
    const { id } = await params;
    const session = await prisma.studySession.findUnique({ where: { id } });
    if (!session) {
      return NextResponse.json({ error: "Sessão não encontrada." }, { status: 404 });
    }
    if (session.status !== "in_progress") {
      return NextResponse.json({ error: "Esta sessão já foi encerrada." }, { status: 400 });
    }

    const endedAt = new Date();
    const durationSec = Math.max(
      1,
      Math.round((endedAt.getTime() - session.startedAt.getTime()) / 1000),
    );

    const updated = await prisma.studySession.update({
      where: { id },
      data: {
        endedAt,
        durationSec,
        status: "completed",
      },
    });

    await awardSessionXp(durationSec, session.topicId);
    return NextResponse.json({ session: updated });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Erro ao encerrar a sessão." }, { status: 500 });
  }
}
