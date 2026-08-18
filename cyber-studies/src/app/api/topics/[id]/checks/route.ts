import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

type Params = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, { params }: Params) {
  try {
    await params;
    const body = (await request.json()) as { checkId?: string; done?: boolean };
    if (!body.checkId || typeof body.done !== "boolean") {
      return NextResponse.json({ error: "Dados inválidos." }, { status: 400 });
    }

    const check = await prisma.topicCheck.update({
      where: { id: body.checkId },
      data: { done: body.done },
    });

    return NextResponse.json({ check });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Erro ao atualizar o checklist." }, { status: 500 });
  }
}
