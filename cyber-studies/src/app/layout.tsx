import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { AppShell } from "@/components/AppShell";
import { ToastHost } from "@/components/Toast";
import { getDashboardData } from "@/lib/queries";
import { getActiveTrackSlug } from "@/lib/track";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Estudos — Cyber e Programação",
  description: "Acompanhamento de trilhas de Cybersecurity e Programação.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const activeTrack = await getActiveTrackSlug();
  let overallPercent = 0;
  let xp = 0;
  let streak = 0;
  try {
    const data = await getDashboardData(activeTrack);
    overallPercent = data.percent;
    xp = data.xp;
    streak = data.streak;
  } catch {
    overallPercent = 0;
  }

  return (
    <html lang="pt-BR">
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
        <AppShell
          overallPercent={overallPercent}
          xp={xp}
          streak={streak}
          activeTrack={activeTrack}
        >
          {children}
        </AppShell>
        <ToastHost />
      </body>
    </html>
  );
}
