import type { Metadata } from "next";
import Link from "next/link";
import { Container, PageHeader, Notice } from "@/components/ui";
import { DEMO_ACCOUNTS, getSession } from "@/lib/auth";
import { ROLE_LABEL, can } from "@/lib/rbac";
import { Accounts } from "../login/Accounts";
import { ActionButton } from "@/components/client";

export const metadata: Metadata = { title: "Режим презентации" };
const TOUR: [string, string, string, string][] = [
  ["1", "Новый университетский портал", "/", "Hero, официальная статистика с датой и источником, порядок блоков из CMS"],
  ["2", "Глобальный поиск", "/search?q=medicina", "Ctrl+K, опечатки, транслит, подсветка"],
  ["3", "Каталог программ и сравнение", "/education", "Фильтры, сравнение до трёх программ"],
  ["4", "Портал абитуриента", "/admissions#assistant", "Помощник по поступлению без вымышленных правил"],
  ["5", "Мобильная версия", "/", "Откройте DevTools → 375 px: меню, фильтры, кабинет"],
  ["6", "KRSU Alumni", "/alumni", "Миссия, 3 шага вступления, возможности"],
  ["7", "Анкета выпускника", "/alumni/join", "5 шагов, черновик, статусы"],
  ["8", "Каталог выпускников (выпускник)", "/alumni/directory", "Защищён, контакты скрыты, запрос на знакомство"],
  ["9", "Карта сообщества", "/alumni/map", "Агрегированно, k-анонимность, текстовая версия"],
  ["10", "Наставничество", "/alumni/mentorship", "Запрос, «Спроси выпускника», лимиты"],
  ["11", "Career Hub", "/alumni/careers", "Фильтры, публикация через модерацию"],
  ["12", "Календарь мероприятий", "/events", "Карточки / список / календарь, регистрация, ICS, QR"],
  ["13", "Личный кабинет", "/alumni/dashboard", "Цифровая карта DEMO, приватность, удаление аккаунта"],
  ["14", "Административная панель", "/admin", "Верификация, CMS-workflow, роли, журнал"],
];

export default async function Page() {
  const s = await getSession();
  return (
    <>
      <PageHeader dark crumbs={[{ label: "Режим презентации" }]} eyebrow="Presentation Mode" title="Демонстрация для руководства и заказчиков" lead="Маршрут на 10–15 минут, безопасные демо-аккаунты и сброс изменений после показа." />
      <Container className="space-y-12 py-12">
        <section><h2 className="t-h2">Маршрут показа</h2>
          <ol className="mt-6 grid gap-px bg-line sm:grid-cols-2">{TOUR.map(([n, t, h, d]) => <li key={n} className="bg-white"><Link href={h} className="group flex h-full gap-4 p-5 hover:bg-ivory"><span className="font-serif text-3xl text-gold">{n.padStart(2, "0")}</span><span><span className="block font-semibold group-hover:underline">{t}</span><span className="t-caption text-muted">{d}</span></span></Link></li>)}</ol>
        </section>
        <section><h2 className="t-h2">Демо-аккаунты</h2><p className="mt-2 text-muted">Без паролей: вход выбором роли. В production отключаются (<code>DEMO_MODE=false</code>).</p><div className="mt-6"><Accounts accounts={DEMO_ACCOUNTS.map((a) => ({ id: a.id, title: a.title, note: a.note, role: ROLE_LABEL[a.role] }))} next="/presentation" loggedIn={!!s} /></div></section>
        <section className="border border-line bg-ivory p-6"><h2 className="t-h3">Сброс демонстрационных изменений</h2>
          {can(s?.role, "demo.reset") ? <div className="mt-4"><ActionButton variant="accent" url="/api/demo/reset" confirm="Сбросить все изменения, сделанные во время показа?" done="Стенд сброшен к исходному состоянию">Сбросить демо-данные</ActionButton></div> : <div className="mt-3"><Notice tone="info">Сброс доступен роли «Администратор» — войдите выше.</Notice></div>}
        </section>
      </Container>
    </>
  );
}
