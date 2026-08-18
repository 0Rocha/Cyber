"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/", label: "Início" },
  { href: "/plan", label: "Plano" },
  { href: "/history", label: "Histórico" },
];

export function AppShell({
  children,
  overallPercent,
  xp,
  streak,
}: {
  children: React.ReactNode;
  overallPercent: number;
  xp: number;
  streak: number;
}) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen">
      <header className="border-b border-[var(--line)]">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-6 px-6 py-4">
          <Link href="/" className="text-sm font-medium tracking-tight">
            Cyber
          </Link>
          <nav className="flex items-center gap-5 text-sm">
            {LINKS.map((link) => {
              const active =
                link.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(link.href);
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
