"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useTransition } from "react";
import type { TrackSlug } from "@/lib/track";

const LINKS = [
  { href: "/", label: "Início" },
  { href: "/plan", label: "Plano" },
  { href: "/history", label: "Histórico" },
];

const TRACKS: { slug: TrackSlug; label: string }[] = [
  { slug: "cyber", label: "Cyber" },
  { slug: "programming", label: "Programação" },
];

export function AppShell({
  children,
  overallPercent,
  xp,
  streak,
  activeTrack,
}: {
  children: React.ReactNode;
  overallPercent: number;
  xp: number;
  streak: number;
  activeTrack: TrackSlug;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  async function switchTrack(track: TrackSlug) {
    if (track === activeTrack || pending) return;
    await fetch("/api/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ track }),
    });
    startTransition(() => router.refresh());
  }

  return (
    <div className="min-h-screen">
      <header className="border-b border-[var(--line)]">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4 px-6 py-4">
          <Link href="/" className="text-sm font-medium tracking-tight">
            Estudos
          </Link>
          <div className="flex items-center gap-1 rounded-md border border-[var(--line)] p-0.5 text-xs">
            {TRACKS.map((track) => (
              <button
                key={track.slug}
                type="button"
                disabled={pending}
                onClick={() => switchTrack(track.slug)}
                className={
                  activeTrack === track.slug
                    ? "rounded px-2.5 py-1 bg-[var(--accent)] text-[var(--bg)]"
                    : "rounded px-2.5 py-1 text-[var(--muted)] hover:text-[var(--text)]"
                }
              >
                {track.label}
              </button>
            ))}
          </div>
          <nav className="flex items-center gap-5 text-sm">
            {LINKS.map((link) => {
              const active =
                link.href === "/" ? pathname === "/" : pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={
                    active
                      ? "text-[var(--text)]"
                      : "text-[var(--muted)] hover:text-[var(--text)]"
                  }
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>
          <div className="hidden font-mono text-xs text-[var(--muted)] sm:flex sm:gap-4">
            <span>{xp} XP</span>
            <span>{streak}d</span>
          </div>
        </div>
        <div className="h-[2px] bg-[var(--line)]">
          <div
            className="h-full bg-[var(--accent)] transition-[width] duration-500"
            style={{ width: `${Math.max(0, Math.min(100, overallPercent))}%` }}
          />
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-6 py-10">{children}</main>
    </div>
  );
}
