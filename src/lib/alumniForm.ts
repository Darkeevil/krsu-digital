// Alumni application form: options, validation and Excel columns, shared by the client and the server.

export const OTHER = "Другое";
// MVD service on the state portal: the applicant orders the certificate about themselves.
export const TUNDUK_URL = "https://portal.tunduk.kg/uslugi/opisanie/309000968";
export const RECORD = ["Нет", "Да"] as const;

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
  fio: string; phone: string; email: string;
  year: string; faculty: string; specialty: string; specialtyOther: string;
  org: string; about: string; record: string; consentRecord: boolean; consent: boolean;
};
export type Field = keyof FormData;
export type Errors = Partial<Record<Field, string>>;

export const EMPTY: FormData = { fio: "", phone: "+996 ", email: "", year: "", faculty: "", specialty: "", specialtyOther: "", org: "", about: "", record: "", consentRecord: false, consent: false };

export const SECTIONS: { id: string; title: string; fields: Field[] }[] = [
  { id: "personal", title: "Личные данные", fields: ["fio", "phone", "email"] },
  { id: "education", title: "Образование", fields: ["year", "faculty", "specialty", "specialtyOther"] },
  { id: "work", title: "Профессиональная деятельность", fields: ["org", "about", "record", "consentRecord", "consent"] },
];

/** "+996 555 123 456"-style grouping while typing; keeps any country code. */
export function formatPhone(raw: string): string {
  const d = raw.replace(/\D/g, "").slice(0, 15);
  if (!d) return "+";
  if (d.startsWith("996")) return ("+996 " + d.slice(3, 6) + " " + d.slice(6, 9) + " " + d.slice(9, 12)).trim();
  return "+" + d;
}

export function validate(d: FormData, only?: Field[]): Errors {
  const e: Errors = {};
  const need = (f: Field) => !only || only.includes(f);
  if (need("fio") && d.fio.trim().split(/\s+/).filter((w) => w.length > 1).length < 2) e.fio = "Укажите фамилию и имя";
  if (need("phone") && !/^\d{9,15}$/.test(d.phone.replace(/\D/g, ""))) e.phone = "Укажите номер полностью, например +996 555 123 456";
  if (need("email") && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(d.email.trim())) e.email = "Проверьте адрес: name@example.com";
  if (need("year") && !d.year) e.year = "Выберите год выпуска";
  if (need("faculty") && !d.faculty) e.faculty = "Выберите факультет или институт";
  const free = d.faculty === OTHER || d.specialty === OTHER;
  if (need("specialty") && !free && !d.specialty) e.specialty = "Выберите специальность";
  if (need("specialtyOther") && free && d.specialtyOther.trim().length < 2) e.specialtyOther = "Укажите факультет и специальность";
  if (need("org") && d.org.trim().length < 2) e.org = "Укажите организацию или текущий статус";
  if (need("record") && !(RECORD as readonly string[]).includes(d.record)) e.record = "Выберите ответ";
  if (need("consentRecord") && !d.consentRecord) e.consentRecord = "Нужно согласие на обработку сведений о судимости";
  if (need("consent") && !d.consent) e.consent = "Нужно согласие на обработку данных";
  return e;
}

/** Server side: keeps only known fields, as strings of bounded length. */
export function sanitize(raw: unknown): FormData {
  const r = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const str = (k: Field, max = 300) => (typeof r[k] === "string" ? (r[k] as string).trim().slice(0, max) : "");
  return {
    fio: str("fio"), phone: str("phone", 40), email: str("email", 200), year: str("year", 4), faculty: str("faculty"),
    specialty: str("specialty"), specialtyOther: str("specialtyOther"), org: str("org"), about: str("about", 2000),
    record: str("record", 3), consentRecord: r.consentRecord === true, consent: r.consent === true,
  };
}

export type Application = FormData & { id: number; createdAt: string; variant: number };

/** Excel / Telegram columns, in order. */
export const COLUMNS: [string, (a: Application) => string | number][] = [
  ["№", (a) => a.id],
  ["Дата заявки", (a) => new Date(a.createdAt).toLocaleString("ru-RU", { timeZone: "Asia/Bishkek" })],
  ["ФИО", (a) => a.fio],
  ["Телефон", (a) => a.phone],
  ["Email", (a) => a.email],
  ["Год выпуска", (a) => a.year],
  ["Факультет / институт", (a) => (a.faculty === OTHER ? "Другой" : a.faculty)],
  ["Специальность", (a) => [a.specialty !== OTHER ? a.specialty : "", a.specialtyOther].filter(Boolean).join("; ")],
  ["Место работы", (a) => a.org],
  ["Судимость (со слов заявителя)", (a) => a.record],
  ["Доп. информация", (a) => a.about],
  ["Согласие на обработку данных", (a) => (a.consent && a.consentRecord ? "Да" : "Нет")],
  ["Вариант формы", (a) => a.variant],
];
