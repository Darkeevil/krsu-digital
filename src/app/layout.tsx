import type { Metadata, Viewport } from "next";
import { Manrope } from "next/font/google";
import "./globals.css";

const manrope = Manrope({ variable: "--font-manrope", subsets: ["latin", "cyrillic"], display: "swap" });

export const metadata: Metadata = {
  title: "Ассоциация выпускников КРСУ — варианты анкеты (демо)",
  description: "Демонстрационная концепция: пять вариантов формы вступления в Ассоциацию выпускников КРСУ. Не официальный сайт.",
  robots: { index: false, follow: false }, // demo stays out of search engines
};
export const viewport: Viewport = { themeColor: "#222e9a" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru" className={`${manrope.variable} antialiased`}>
      <body className="bg-white">{children}</body>
    </html>
  );
}
