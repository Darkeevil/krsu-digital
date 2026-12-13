import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";

// Copy of krsu.kg/molodezh/associaciya-vypusknikov/ (text as published). Only the form block differs per variant.
export const VARIANT_NAMES = ["По ТЗ", "С прогрессом", "С преимуществами", "Боковая панель", "Всплывающее окно"];

function DemoBar({ n }: { n: number }) {
  return (
    <div className="bg-[#0d1340] text-white">
      <div className="mx-auto flex max-w-[1240px] flex-col gap-2 px-4 py-2 sm:flex-row sm:items-center sm:gap-5 sm:px-8">
        <p className="shrink-0 text-xs text-white/70">Демо-концепция · не официальный сайт КРСУ<span className="sm:hidden"> · вариант формы:</span></p>
        <nav aria-label="Варианты формы" className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
          <ul className="flex gap-1.5">
            {VARIANT_NAMES.map((name, i) => (
              <li key={name}>
                <Link href={`/v/${i + 1}#form`} aria-current={n === i + 1 ? "page" : undefined}
                  className={`block min-w-9 whitespace-nowrap rounded-full px-3.5 py-1.5 text-center text-sm font-semibold transition ${n === i + 1 ? "bg-white text-[#0d1340]" : "text-white/80 hover:bg-white/10"}`}>
                  {i + 1}<span className="hidden sm:inline">. {name}</span><span className="sr-only sm:hidden">. {name}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </div>
  );
}

const Ico = ({ d }: { d: string }) => <svg viewBox="0 0 24 24" className="size-[18px]" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden><path d={d} /></svg>;
const hbtn = "hidden sm:grid h-10 w-[46px] place-items-center rounded-[10px] border border-white/40";

function Header() {
  return (
    <header className="krsu-header text-white">
      <div className="mx-auto flex h-[58px] max-w-[1240px] items-center justify-between px-4 sm:px-8">
        <Image src="/krsu-logo-white.svg" alt="КРСУ — Кыргызско-Российский Славянский университет" width={84} height={34} priority unoptimized />
        <div className="flex items-center gap-2.5" aria-hidden>
          <span className="hidden h-10 items-center gap-3 rounded-[10px] border border-white/40 px-3 text-sm sm:flex">RU <Ico d="M6 9l6 6 6-6" /></span>
          <span className={hbtn}><Ico d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7 8a7 7 0 0 1 14 0" /></span>
          <span className={hbtn}><Ico d="M4 8h16v11H4zM9 8V5h6v3" /></span>
          <span className={hbtn}><Ico d="M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14Zm5-2 4 4" /></span>
          <span className={hbtn}><Ico d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12Zm10 3a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z" /></span>
          <span className="grid h-10 w-[46px] place-items-center rounded-[10px] border border-white/40"><svg width="22" height="16" viewBox="0 0 22 16" aria-hidden><path d="M0 1h22M0 8h22M0 15h22" stroke="currentColor" strokeWidth="2" /></svg></span>
        </div>
      </div>
    </header>
  );
}

const SIDE = ["Календарь мероприятий", "Стипендии и социальная поддержка", "Психологическая поддержка", "Центр карьеры и трудоустройства", "От резюме до собеседования", "Паспорт универсальных компетенций", "Ассоциация выпускников", "Учебно-оздоровительный комплекс «Жаштык»"];

function Sidebar() {
  const chev = (up: boolean) => <svg viewBox="0 0 24 24" className={`size-4 ${up ? "rotate-180" : ""}`} fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden><path d="M6 9l6 6 6-6" /></svg>;
  return (
    <aside className="hidden lg:block" aria-label="Раздел «Молодежь»">
      <div className="sticky top-6 rounded-xl bg-white p-2.5 text-[15px] text-ink shadow-[0_4px_30px_rgba(0,0,0,0.08)]">
        <p className="flex items-center justify-between px-2.5 py-2.5 font-semibold">Структура управления {chev(false)}</p>
        <p className="flex items-center justify-between px-2.5 py-2.5 font-semibold">Поддержка и возможности {chev(true)}</p>
        <ul>
          {SIDE.map((s) => <li key={s} className={`rounded-md px-5 py-1.5 leading-snug ${s === "Ассоциация выпускников" ? "bg-[#222e9a]/10 text-krsu-navy" : ""}`}>{s}</li>)}
        </ul>
      </div>
    </aside>
  );
}

const B = ({ children }: { children: ReactNode }) => <ul className="my-4 list-disc space-y-2 pl-6 marker:text-ink/60">{children}</ul>;
const H = ({ children }: { children: ReactNode }) => <h2 className="mb-4 mt-9 text-center text-base font-bold">{children}</h2>;

function Article() {
  return (
    <div className="text-[16px] leading-[1.45] text-ink [&_p]:my-4">
      <p><b>Выпускники КРСУ</b> — это наша гордость, важнейшая часть университетского сообщества и надёжные партнёры в развитии университета.</p>
      <p>За годы своей деятельности Кыргызско-Российский Славянский университет имени первого Президента Российской Федерации Б.Н. Ельцина подготовил десятки тысяч специалистов, которые успешно работают в сфере науки, образования, государственного управления, бизнеса, медицины, информационных технологий, культуры и общественной деятельности в Кыргызстане, России и многих других странах мира.</p>
      <p>Ассоциация выпускников КРСУ объединяет выпускников разных поколений и направлений подготовки для поддержания связи с университетом, развития профессионального сообщества и содействия дальнейшему развитию КРСУ.</p>
      <H>🎯 Наша миссия</H>
      <p>Укрепление взаимодействия между выпускниками и университетом, развитие профессионального и экспертного сообщества выпускников, поддержка студентов и молодых специалистов, а также содействие развитию КРСУ в образовательной, научной, международной и общественной сферах.</p>
      <H>Основные направления деятельности</H>
      <p>Ассоциация выпускников КРСУ:</p>
      <B>
        <li>способствует развитию взаимодействия выпускников с университетом;</li>
        <li>развивает профессиональное сообщество выпускников;</li>
        <li>поддерживает программы наставничества и профессиональной ориентации студентов;</li>
        <li>содействует трудоустройству студентов и выпускников;</li>
        <li>организует профессиональные, научные, культурные и общественные мероприятия;</li>
        <li>поддерживает международное сотрудничество и развитие сети выпускников КРСУ в разных странах;</li>
        <li>содействует привлечению благотворительной поддержки для развития университета.</li>
      </B>
      <H>🚀 Возможности для членов Ассоциации</H>
      <p>Члены Ассоциации могут:</p>
      <B>
        <li>участвовать в мероприятиях и проектах Ассоциации;</li>
        <li>поддерживать профессиональные связи с выпускниками разных поколений;</li>
        <li>выступать экспертами, наставниками и приглашёнными спикерами для студентов;</li>
        <li>участвовать в обсуждении инициатив по развитию университета;</li>
        <li>получать информацию о деятельности Ассоциации и мероприятиях КРСУ;</li>
        <li>участвовать в выборах органов управления Ассоциации.</li>
      </B>
      <H>🤝 Как поддержать университет</H>
      <p>Выпускники могут принимать участие в развитии КРСУ различными способами:</p>
      <B>
        <li>проводить мастер-классы, лекции и встречи со студентами;</li>
        <li>содействовать организации практик и стажировок;</li>
        <li>участвовать в реализации образовательных, научных и социальных проектов;</li>
        <li>поддерживать инициативы университета через Фонд целевого капитала (эндаумент) КРСУ.</li>
      </B>
      <p>Добровольные пожертвования направляются в Фонд целевого капитала КРСУ. В соответствии с условиями договора пожертвования инвестиционный доход от целевого капитала может использоваться для реализации программ и проектов Ассоциации выпускников КРСУ.</p>
      <H>📢 Как вступить в Ассоциацию</H>
      <p>Для вступления в Ассоциацию выпускников КРСУ необходимо:</p>
      <ol className="my-4 list-decimal space-y-2 pl-6">
        <li>Заполнить анкету выпускника.</li>
        <li>Подать заявление о вступлении в Ассоциацию в электронной или письменной форме.</li>
        <li>Поддерживать актуальность контактных данных для взаимодействия с университетом и сообществом выпускников.</li>
      </ol>
      <H>Присоединяйтесь к сообществу выпускников КРСУ</H>
      <p>Диплом КРСУ объединяет тысячи выпускников разных поколений и профессий. Поддерживайте связь с университетом, участвуйте в развитии новых проектов, делитесь опытом и помогайте формировать будущее КРСУ вместе с нами.</p>
      <p>Официальные страницы Ассоциации выпускников КРСУ в социальных сетях:</p>
      <p><a className="text-krsu-blue underline" href="https://chat.whatsapp.com/KZifIIOHVIKL46iAPH5XnC" target="_blank" rel="noreferrer">Whatsapp</a></p>
      <p><a className="text-krsu-blue underline" href="https://t.me/alumniassociation312" target="_blank" rel="noreferrer">Telegram</a></p>
    </div>
  );
}

const FOOT: [string, string[]][] = [
  ["", ["Сведения об образовательной организации", "Программа, стратегия развития университета", "Структура университета", "Контакты и реквизиты", "Вакансии", "Организация мероприятий", "Новости", "Периодические издания", "Фирменный стиль", "Закупки", "Международная деятельность", "Молодежь", "Научно-инновационная деятельность", "Образовательная деятельность", "Общая информация"]],
  ["Наука и инновации", ["Нормативно-методическая документация", "Публикационная активность", "Диссертации и авторефераты РФ", "Конкурсы, Гранты, Конференции", "R&D проекты", "Научно-инновационное управление", "Цифровая платформа \"Наука\"", "Аспирантура и докторантура", "Научные школы, направления", "Научно-исследовательские институты и центры", "Учебно-научные лаборатории"]],
  ["Обучающимся", ["Поступление 2026", "Студенту", "Магистранту", "Аспиранту", "Ординатору", "Докторанту (PhD)"]],
];

function Footer() {
  return (
    <footer className="mt-20 bg-krsu-navy text-white">
      <div className="mx-auto max-w-[1240px] px-4 sm:px-8">
        <div className="flex flex-col gap-5 border-b border-white/15 py-6 md:flex-row md:items-center md:justify-between">
          <Image src="/krsu-logo-white.svg" alt="КРСУ" width={110} height={45} unoptimized />
          <ul className="flex flex-wrap gap-x-4 gap-y-1 text-[15px]">{["Поступление 2026", "Студенту", "Магистранту", "Аспиранту", "Ординатору", "Докторанту (PhD)"].map((s) => <li key={s}>{s}</li>)}</ul>
        </div>
        <div className="grid gap-8 py-10 text-[15px] sm:grid-cols-2 lg:grid-cols-3">
          {FOOT.map(([t, items], i) => (
            <div key={i}>
              {t && <p className="mb-3 font-bold">{t}</p>}
              <ul className="space-y-2 text-white/75">{items.map((s) => <li key={s}>{s}</li>)}</ul>
              {i === 2 && (
                <>
                  <p className="mb-3 mt-8 font-bold">Институты</p>
                  <ul className="space-y-2 text-white/75">{["Политехнический институт", "Академия образования им. Л.С. Выготского", "Институт Клинической медицины и биомедицинских технологий", "Социо-гуманитарный институт"].map((s) => <li key={s}>{s}</li>)}</ul>
                </>
              )}
            </div>
          ))}
        </div>
        <div className="flex flex-col gap-2 border-t border-white/15 py-6 text-sm text-white/70 md:flex-row md:justify-between">
          <p>МОО ВО “Кыргызско-Российский Славянский Университет” 720000, г. Бишкек, ул. Киевская, 44</p>
          <p>Политика конфиденциальности · 0+</p>
        </div>
      </div>
    </footer>
  );
}

export function KrsuPage({ n, form }: { n: number; form: ReactNode }) {
  return (
    <>
      <DemoBar n={n} />
      <Header />
      <main className="mx-auto grid max-w-[1240px] gap-12 px-4 pt-7 sm:px-8 lg:grid-cols-[minmax(0,1fr)_268px]">
        <div>
          <nav aria-label="Хлебные крошки" className="text-xs uppercase text-ink/55">
            <ol className="flex flex-wrap items-center gap-x-2.5"><li>Главная</li><li aria-hidden>•</li><li>Молодежь</li><li aria-hidden>•</li><li className="text-ink" aria-current="page">Ассоциация выпускников</li></ol>
          </nav>
          <h1 className="mt-5 text-[32px] font-medium leading-tight text-ink sm:text-[42px]">Ассоциация выпускников</h1>
          <div className="my-10 text-center sm:my-12">
            <a href="#form" className="inline-block rounded-[50px] bg-krsu-blue px-9 py-3.5 text-lg font-semibold text-white shadow-[0_10px_30px_rgba(0,86,179,0.3)] transition hover:bg-[#00479a] sm:text-xl">Вступить в Ассоциацию</a>
          </div>
          <div className="max-w-[720px]"><Article /></div>
          <section id="form" aria-label="Анкета выпускника" className="mt-12 scroll-mt-6">{form}</section>
        </div>
        <Sidebar />
      </main>
      <Footer />
    </>
  );
}
