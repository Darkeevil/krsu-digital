import type { Metadata } from "next";
import Link from "next/link";
import { CalendarClock, BookOpen, Library, Wallet, Home, HeartHandshake, Users, Dumbbell, CalendarDays, Briefcase, Building, MessageSquare, FileText, UserCircle } from "lucide-react";
import { PageHeader, Section, LinkButton, Badge } from "@/components/ui";
import { FAQ } from "@/lib/seed";
import { OFFICIAL } from "@/lib/site";

export const metadata: Metadata = { title: "Студенческие сервисы" };
const K = "https://www.krsu.kg";
const SERVICES = [
  [UserCircle, "Личный кабинет", "Официальный кабинет студента", OFFICIAL.studentCabinet, "ext"], [CalendarClock, "Расписание", "Официальное расписание занятий", `${K}/obuchayushhimsya/raspisanie/`, "ext"],
  [BookOpen, "Учебные материалы", "LMS и электронные курсы", "#lms", ""], [Library, "Электронная библиотека", "Библиотека КРСУ", `${K}/obrazovanie/biblioteka/`, "ext"],
  [Wallet, "Стипендии", "Стипендии и социальная поддержка", `${K}/obuchayushhimsya/studentu-universiteta/`, "ext"], [Home, "Общежития", "Заселение и проживание", "#housing", ""],
  [HeartHandshake, "Социальная и психологическая поддержка", "Психологическая служба", `${K}/molodezh/`, "ext"], [Users, "Студенческие клубы", "Объединения и клубы", `${K}/molodezh/`, "ext"],
  [Dumbbell, "Спортивные секции", "Управление физвоспитания, спорта и туризма", `${K}/molodezh/`, "ext"], [CalendarDays, "Мероприятия", "Календарь университета", "/events", ""],
  [Briefcase, "Карьерный центр", "Вакансии, стажировки, практика", "/alumni/careers", ""], [Building, "МФЦ", "Единое окно услуг (концепция)", "#mfc", ""],
  [MessageSquare, "Обращения", "Вопрос или жалоба в университет", "/university/contacts", ""], [FileText, "Справки и документы", "Заказ справок (через официальный кабинет)", OFFICIAL.studentCabinet, "ext"],
] as const;

export default function Page() {
  return (
    <>
      <PageHeader crumbs={[{ label: "Студенческая жизнь" }]} eyebrow="Студентам" title="Сервисы для студентов" lead="Все сервисы в одном месте. Академические данные (оценки, расписание, справки) остаются в официальных системах университета — портал на них ссылается.">
        <LinkButton href="/students/dashboard">Демо: Student Dashboard</LinkButton>
      </PageHeader>
      <Section>
        <ul className="grid gap-px bg-line sm:grid-cols-2 lg:grid-cols-4">
          {SERVICES.map(([I, t, d, h, ext]) => (
            <li key={t} id={h.startsWith("#") ? h.slice(1) : undefined} className="bg-white">
              <Link href={h} className="group flex h-full flex-col gap-2 p-6 hover:bg-ivory" {...(ext ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
                <I className="size-6 text-burgundy" aria-hidden /><span className="font-semibold group-hover:underline">{t}</span><span className="t-caption text-muted">{d}</span>{ext && <Badge tone="ok">официальная система</Badge>}
              </Link>
            </li>
          ))}
        </ul>
        <span id="housing" /><span id="scholarships" /><span id="library" />
      </Section>
      <Section id="faq" tone="ivory" title="Частые вопросы студентов">
        <div className="max-w-3xl divide-y divide-line border-y border-line">{FAQ.filter((f) => f.topic === "Студентам").map((f) => <details key={f.q} className="group py-4"><summary className="flex cursor-pointer list-none justify-between gap-4 font-semibold">{f.q}<span className="text-2xl text-burgundy group-open:rotate-45 transition-transform" aria-hidden>+</span></summary><p className="mt-3 text-muted">{f.a}</p></details>)}</div>
      </Section>
    </>
  );
}
