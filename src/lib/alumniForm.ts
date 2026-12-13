// Alumni application form: options, validation and Excel columns, shared by the client and the server.

export const OTHER = "Другое";

/** Phone country codes; Kyrgyzstan first and the default. */
export const COUNTRIES = [
  ["KG", "🇰🇬", "Кыргызстан", "+996"], ["KZ", "🇰🇿", "Казахстан", "+7"], ["RU", "🇷🇺", "Россия", "+7"], ["UZ", "🇺🇿", "Узбекистан", "+998"],
  ["TJ", "🇹🇯", "Таджикистан", "+992"], ["TM", "🇹🇲", "Туркменистан", "+993"], ["BY", "🇧🇾", "Беларусь", "+375"], ["UA", "🇺🇦", "Украина", "+380"],
  ["AZ", "🇦🇿", "Азербайджан", "+994"], ["AM", "🇦🇲", "Армения", "+374"], ["GE", "🇬🇪", "Грузия", "+995"], ["MD", "🇲🇩", "Молдова", "+373"],
  ["TR", "🇹🇷", "Турция", "+90"], ["CN", "🇨🇳", "Китай", "+86"], ["KR", "🇰🇷", "Южная Корея", "+82"], ["AE", "🇦🇪", "ОАЭ", "+971"],
  ["DE", "🇩🇪", "Германия", "+49"], ["PL", "🇵🇱", "Польша", "+48"], ["CZ", "🇨🇿", "Чехия", "+420"], ["GB", "🇬🇧", "Великобритания", "+44"],
  ["US", "🇺🇸", "США / Канада", "+1"],
] as const;
export const dialCode = (iso: string) => (COUNTRIES.find((c) => c[0] === iso) ?? COUNTRIES[0])[3];

/** Ready-made phrases for "about"; a tap adds the phrase to the text. */
export const ABOUT_PRESETS = [
  "Готов(а) выступить перед студентами",
  "Могу стать наставником для студентов",
  "Могу предложить стажировку или вакансии",
  "Хочу участвовать в мероприятиях Ассоциации",
  "Хочу найти выпускников своего курса",
];

// Current KRSU structure (krsu.kg) with typical directions; graduates of former faculties pick OTHER.
export const FACULTIES: Record<string, string[]> = {
  "Политехнический институт": ["Архитектура", "Строительство", "Дизайн среды", "Программная инженерия", "Информатика и вычислительная техника", "Прикладная информатика", "Мехатроника и робототехника", "Техносферная безопасность"],
  "Академия образования им. Л.С. Выготского": ["Психология", "Педагогическое образование", "Русский язык и литература", "Психология образования"],
  "Институт клинической медицины и биомедицинских технологий": ["Лечебное дело", "Педиатрия", "Стоматология", "Ординатура"],
  "Социо-гуманитарный институт": ["Юриспруденция", "Международные отношения", "Журналистика", "Реклама и связи с общественностью", "Экономика", "Менеджмент", "Лингвистика"],
  "Международная бизнес-академия": ["MBA", "Менеджмент"],
  "Колледж КРСУ": ["Информационные системы"],
  [OTHER]: [],
};

const NOW = new Date().getFullYear();
export const YEARS = Array.from({ length: NOW - 1996 }, (_, i) => String(NOW - i)); // first KRSU graduates — late 1990s

export type FormData = {
  fio: string; country: string; phone: string; email: string;
  year: string; faculty: string; specialty: string; specialtyOther: string;
  org: string; position: string; about: string; consent: boolean;
};
export type Field = keyof FormData;
export type Errors = Partial<Record<Field, string>>;

export const EMPTY: FormData = { fio: "", country: "KG", phone: "", email: "", year: "", faculty: "", specialty: "", specialtyOther: "", org: "", position: "", about: "", consent: false };

export const SECTIONS: { id: string; title: string; fields: Field[] }[] = [
  { id: "personal", title: "Личные данные", fields: ["fio", "phone", "email"] },
  { id: "education", title: "Образование", fields: ["year", "faculty", "specialty", "specialtyOther"] },
  { id: "work", title: "Профессиональная деятельность", fields: ["org", "position", "about", "consent"] },
];

/** National part grouped by three while typing ("555 123 456"); a pasted "+code…" prefix is dropped. */
export function formatPhone(raw: string, iso = "KG"): string {
  const code = dialCode(iso).slice(1);
  let d = raw.replace(/\D/g, "");
  if (raw.trim().startsWith("+") && d.startsWith(code)) d = d.slice(code.length);
  if (iso === "KG" && d.length === 10 && d.startsWith("0")) d = d.slice(1); // local 0555… form
  d = d.slice(0, iso === "KG" ? 9 : 15 - code.length);
  return d.replace(/(\d{3})(?=\d)/g, "$1 ");
}

export function validate(d: FormData, only?: Field[]): Errors {
  const e: Errors = {};
  const need = (f: Field) => !only || only.includes(f);
  if (need("fio") && d.fio.trim().split(/\s+/).filter((w) => w.length > 1).length < 2) e.fio = "Укажите фамилию и имя";
  const digits = d.phone.replace(/\D/g, "").length;
  if (need("phone") && (d.country === "KG" ? digits !== 9 : digits < 6)) e.phone = d.country === "KG" ? "Укажите 9 цифр номера, например 555 123 456" : "Укажите номер полностью";
  if (need("email") && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(d.email.trim())) e.email = "Проверьте адрес: name@example.com";
  if (need("year") && !d.year) e.year = "Выберите год выпуска";
  if (need("faculty") && !d.faculty) e.faculty = "Выберите факультет или институт";
  const free = d.faculty === OTHER || d.specialty === OTHER;
  if (need("specialty") && !free && !d.specialty) e.specialty = "Выберите специальность";
  if (need("specialtyOther") && free && d.specialtyOther.trim().length < 2) e.specialtyOther = "Укажите факультет и специальность";
  if (need("org") && d.org.trim().length < 2) e.org = "Укажите организацию";
  if (need("position") && d.position.trim().length < 2) e.position = "Укажите должность";
  if (need("consent") && !d.consent) e.consent = "Нужно согласие на обработку данных";
  return e;
}

/** Server side: keeps only known fields, as strings of bounded length. */
export function sanitize(raw: unknown): FormData {
  const r = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const str = (k: Field, max = 300) => (typeof r[k] === "string" ? (r[k] as string).trim().slice(0, max) : "");
  return {
    fio: str("fio"), country: COUNTRIES.some((c) => c[0] === r.country) ? (r.country as string) : "KG", phone: str("phone", 40), email: str("email", 200), year: str("year", 4), faculty: str("faculty"),
    specialty: str("specialty"), specialtyOther: str("specialtyOther"), org: str("org"), position: str("position"), about: str("about", 2000),
    consent: r.consent === true,
  };
}

export type Application = FormData & { id: number; createdAt: string; variant: number };

/** Excel / Telegram columns, in order. Older saved applications may lack newer fields. */
export const COLUMNS: [string, (a: Application) => string | number][] = [
  ["№", (a) => a.id],
  ["Дата заявки", (a) => new Date(a.createdAt).toLocaleString("ru-RU", { timeZone: "Asia/Bishkek" })],
  ["ФИО", (a) => a.fio],
  ["Телефон", (a) => (a.country ? `${dialCode(a.country)} ${a.phone}` : a.phone)],
  ["Email", (a) => a.email],
  ["Год выпуска", (a) => a.year],
  ["Факультет / институт", (a) => (a.faculty === OTHER ? "Другой" : a.faculty)],
  ["Специальность", (a) => [a.specialty !== OTHER ? a.specialty : "", a.specialtyOther].filter(Boolean).join("; ")],
  ["Место работы", (a) => a.org],
  ["Должность", (a) => a.position ?? ""],
  ["Доп. информация", (a) => a.about],
  ["Согласие на обработку данных", (a) => (a.consent ? "Да" : "Нет")],
  ["Вариант формы", (a) => a.variant],
];
