import type { Metadata, Viewport } from "next";
import { Manrope, PT_Serif } from "next/font/google";
import { cookies } from "next/headers";
import "./globals.css";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { ConsentBanner } from "@/components/ConsentBanner";
import { getSession } from "@/lib/auth";
import { can } from "@/lib/rbac";
import { t, type Lang } from "@/lib/site";

const manrope = Manrope({ variable: "--font-manrope", subsets: ["latin", "cyrillic", "cyrillic-ext"], display: "swap" });
const ptSerif = PT_Serif({ variable: "--font-ptserif", subsets: ["latin", "cyrillic", "cyrillic-ext"], weight: ["400", "700"], display: "swap" });

export const metadata: Metadata = {
  title: { default: "КРСУ — Традиции образования. Возможности будущего (демо-концепция)", template: "%s · КРСУ (демо)" },
  description: "Демонстрационная концепция цифрового портала Кыргызско-Российского Славянского университета: программы, поступление, наука, Ассоциация выпускников KRSU Alumni.",
  robots: { index: false, follow: false }, // demo stays out of search engines
  metadataBase: new URL(process.env.SITE_URL || "http://localhost:3000"),
  openGraph: { type: "website", locale: "ru_RU", siteName: "КРСУ — демо-концепция" },
};
export const viewport: Viewport = { themeColor: "#10243B", viewportFit: "cover" };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const lang = ((await cookies()).get("lang")?.value as Lang) || "ru";
  const s = await getSession();
  const home = !s ? "/login" : can(s.role, "admin.access") ? "/admin" : s.role === "student" ? "/students/dashboard" : s.role === "employer" ? "/alumni/careers/post" : "/alumni/dashboard";
  return (
    <html lang={lang} className={`${manrope.variable} ${ptSerif.variable} antialiased`}>
      <body className="flex min-h-dvh flex-col">
        <a href="#main" className="skip-link">{t(lang, "skip")}</a>
        <div className="bg-[#fbf3e2] px-4 py-1.5 text-center text-[0.8rem] font-semibold text-[#5c3f0f]" role="note">
          {t(lang, "demo")} · <a href="/project-overview" className="underline">о проекте</a>{lang !== "ru" && " · translation draft"}
        </div>
        <Header lang={lang} user={s ? { name: s.name, role: s.role, home } : null} />
        <main id="main" tabIndex={-1} className="flex-1 outline-none">{children}</main>
        <Footer />
        <ConsentBanner />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", "@type": "CollegeOrUniversity", name: "Кыргызско-Российский Славянский университет имени Б.Н. Ельцина", alternateName: "КРСУ", url: "https://www.krsu.kg/", address: { "@type": "PostalAddress", streetAddress: "ул. Киевская, 44", addressLocality: "Бишкек", postalCode: "720000", addressCountry: "KG" } }) }} />
      </body>
    </html>
  );
}
