import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { getLocale } from "@/lib/i18n";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ?? "https://gigachance.ch"
  ),
  title: {
    default: "GigaChance — Joue & Gagne chez Giga Tacos Morges",
    template: "%s · GigaChance",
  },
  description:
    "Chaque semaine, un menu offert à gagner. Joue, gagne des chances et tente ta chance au tirage GigaChance, le jeu de Giga Tacos Morges.",
  openGraph: {
    title: "GigaChance — Joue & Gagne",
    description: "Chaque semaine, un menu offert à gagner chez Giga Tacos Morges.",
    locale: "fr_CH",
    type: "website",
  },
  icons: { icon: "/favicon.ico" },
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const locale = await getLocale();
  return (
    <html lang={locale} className={inter.variable}>
      <body className="min-h-screen font-sans">{children}</body>
    </html>
  );
}
