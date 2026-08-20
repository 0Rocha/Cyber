import { cookies } from "next/headers";

export const TRACK_COOKIE = "active_track";
export const DEFAULT_TRACK = "cyber";

export type TrackSlug = "cyber" | "programming";

export function isTrackSlug(value: string | undefined | null): value is TrackSlug {
  return value === "cyber" || value === "programming";
}

export async function getActiveTrackSlug(): Promise<TrackSlug> {
  const jar = await cookies();
  const value = jar.get(TRACK_COOKIE)?.value;
  return isTrackSlug(value) ? value : DEFAULT_TRACK;
}
