// Official facts transferred from krsu.kg (checked 2026-12-11). Source of truth stays krsu.kg;
// in production these come from the CMS (site_settings / page_sections).
export const OFFICIAL = {
  fullName: "Кыргызско-Российский Славянский университет имени первого Президента Российской Федерации Б.Н. Ельцина",
  legalName: "МОО ВО «Кыргызско-Российский Славянский Университет»",
  short: "КРСУ",
  address: "720000, г. Бишкек, ул. Киевская, 44",
  admissionsHotline: "+996 (777) 43-12-11",
  site: "https://www.krsu.kg/",
  checkedAt: "2026-12-11",
  social: [
    { name: "Telegram", href: "https://t.me/krsu_official" },
    { name: "Instagram", href: "https://www.instagram.com/krsuedu/" },
    { name: "VK", href: "https://vk.com/krsu_kg" },
    { name: "YouTube", href: "https://www.youtube.com/c/%D0%A2%D0%B5%D0%BB%D0%B5%D1%86%D0%B5%D0%BD%D1%82%D1%80%D0%9A%D0%A0%D0%A1%D0%A3" },
    { name: "Facebook", href: "https://www.facebook.com/krsuedu" },
  ],
  alumni: {
    whatsapp: "https://chat.whatsapp.com/KZifIIOHVIKL46iAPH5XnC",
    telegram: "https://t.me/alumniassociation312",
    source: "https://www.krsu.kg/molodezh/associaciya-vypusknikov/",
  },
  endowmentSource: "https://www.krsu.kg/universitet/fond-celevogo-kapitala-krsu/",
  studentCabinet: "https://student.krsu.kg/auth",
};

export type Stat = { value: number; label: string };
export const OFFICIAL_STATS: Stat[] = [
  { value: 8557, label: "обучающихся" },
  { value: 1512, label: "сотрудников" },
  { value: 14, label: "корпусов" },
  { value: 165, label: "направлений" },
];

export type NavItem = { label: string; href: string; children?: { title: string; links: { label: string; href: string }[] }[]; audience?: { label: string; href: string }[] };

export const MAIN_NAV: NavItem[] = [
  {
    label: "Университет", href: "/university",
    children: [
      { title: "О КРСУ", links: [{ label: "Об университете", href: "/university/about" }, { label: "История", href: "/university/history" }, { label: "Миссия и ценности", href: "/university/mission" }, { label: "Стратегия развития", href: "/university/strategy" }] },
      { title: "Управление", links: [{ label: "Руководство", href: "/university/leadership" }, { label: "Структура", href: "/university/structure" }, { label: "Учёный совет", href: "/university/council" }] },
      { title: "Документы", links: [{ label: "Документы", href: "/university/documents" }, { label: "Лицензии и аккредитации", href: "/university/licenses" }, { label: "Противодействие коррупции", href: "/university/anticorruption" }] },
      { title: "Кампус", links: [{ label: "Кампусы и корпуса", href: "/university/campus" }, { label: "Партнёры", href: "/university/partners" }, { label: "Вакансии", href: "/university/vacancies" }, { label: "Контакты", href: "/university/contacts" }] },
    ],
  },
  {
    label: "Образование", href: "/education",
    children: [
      { title: "Программы", links: [{ label: "Каталог программ", href: "/education" }, { label: "Сравнить программы", href: "/education/compare" }] },
      { title: "Институты", links: [{ label: "Политехнический институт", href: "/university/structure#poly" }, { label: "Академия образования им. Л.С. Выготского", href: "/university/structure#vygotsky" }, { label: "Институт клинической медицины", href: "/university/structure#med" }, { label: "Социо-гуманитарный институт", href: "/university/structure#socio" }] },
      { title: "Ещё", links: [{ label: "Колледж", href: "/university/structure#college" }, { label: "Библиотека", href: "/students#library" }] },
    ],
  },
  {
    label: "Абитуриентам", href: "/admissions",
    children: [{ title: "Поступление", links: [{ label: "Как поступить", href: "/admissions#steps" }, { label: "Помощник по поступлению", href: "/admissions#assistant" }, { label: "Иностранным абитуриентам", href: "/admissions#international" }, { label: "Вопросы и ответы", href: "/admissions#faq" }] }],
  },
  { label: "Наука", href: "/research" },
  { label: "Международная деятельность", href: "/international" },
  { label: "Студенческая жизнь", href: "/students" },
  {
    label: "Выпускники", href: "/alumni",
    children: [
      { title: "KRSU Alumni", links: [{ label: "Главная Ассоциации", href: "/alumni" }, { label: "Вступить", href: "/alumni/join" }, { label: "Ассоциация: управление и документы", href: "/alumni/association" }] },
      { title: "Сообщество", links: [{ label: "Каталог выпускников", href: "/alumni/directory" }, { label: "Карта сообщества", href: "/alumni/map" }, { label: "Клубы", href: "/alumni/clubs" }, { label: "Истории", href: "/alumni/stories" }] },
      { title: "Возможности", links: [{ label: "Наставничество", href: "/alumni/mentorship" }, { label: "Career Hub", href: "/alumni/careers" }, { label: "Мероприятия", href: "/events" }, { label: "Эндаумент", href: "/alumni/endowment" }] },
    ],
  },
  { label: "Медиацентр", href: "/media" },
];

export const UTILITY_NAV = [
  { label: "Студентам", href: "/students" },
  { label: "Преподавателям", href: "/university/documents" },
  { label: "Работодателям", href: "/alumni/careers#employers" },
  { label: "Контакты", href: "/university/contacts" },
];

export type Lang = "ru" | "ky" | "en";
export const LANGS: { code: Lang; label: string; draft: boolean }[] = [
  { code: "ru", label: "Рус", draft: false },
  { code: "ky", label: "Кыр", draft: true },
  { code: "en", label: "Eng", draft: true },
];

// Interface strings. ky/en are unverified drafts (marked in UI).
const DICT = {
  ru: { search: "Поиск", cabinet: "Личный кабинет", demo: "Демонстрационная концепция. Не является официальным сайтом КРСУ", skip: "Перейти к содержанию", menu: "Меню", apply: "Поступить в КРСУ", findProgram: "Найти программу", about: "Узнать об университете" },
  ky: { search: "Издөө", cabinet: "Жеке кабинет", demo: "Демонстрациялык концепция. КРСУнун расмий сайты эмес", skip: "Мазмунга өтүү", menu: "Меню", apply: "КРСУга тапшыруу", findProgram: "Программа табуу", about: "Университет жөнүндө" },
  en: { search: "Search", cabinet: "Sign in", demo: "Demo concept. Not the official KRSU website", skip: "Skip to content", menu: "Menu", apply: "Apply to KRSU", findProgram: "Find a programme", about: "About the University" },
} as const;
export type DictKey = keyof (typeof DICT)["ru"];
export const t = (lang: Lang, key: DictKey) => DICT[lang]?.[key] ?? DICT.ru[key];

export const fmtDate = (iso: string, opts: Intl.DateTimeFormatOptions = { day: "numeric", month: "long", year: "numeric" }) =>
  new Intl.DateTimeFormat("ru-RU", { timeZone: "Asia/Bishkek", ...opts }).format(new Date(iso));
export const fmtNum = (n: number) => new Intl.NumberFormat("ru-RU").format(n);
