import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

type Params = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, { params }: Params) {
  try {
    const { id } = await params;
    const body = (await request.json()) as { body?: string };
    if (typeof body.body !== "string" || body.body.trim().length === 0) {
      return NextResponse.json({ error: "A anotação não pode ficar vazia." }, { status: 400 });
    }

    const note = await prisma.note.update({
      where: { id },
      data: { body: body.body.trim() },
    });

    return NextResponse.json({ note });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Erro ao salvar anotação." }, { status: 500 });
  }
}

export async function DELETE(_request: Request, { params }: Params) {
  try {
    const { id } = await params;
    await prisma.note.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Erro ao excluir anotação." }, { status: 500 });
  }
}
