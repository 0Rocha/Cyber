import { NextResponse } from "next/server";
import { TRACK_COOKIE, isTrackSlug } from "@/lib/track";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { track?: string };
    if (!isTrackSlug(body.track)) {
      return NextResponse.json({ error: "Trilha inválida." }, { status: 400 });
    }

    const response = NextResponse.json({ track: body.track });
    response.cookies.set(TRACK_COOKIE, body.track, {
      path: "/",
      sameSite: "lax",
      httpOnly: false,
      maxAge: 60 * 60 * 24 * 365,
    });
    return response;
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Erro ao trocar trilha." }, { status: 500 });
  }
}
