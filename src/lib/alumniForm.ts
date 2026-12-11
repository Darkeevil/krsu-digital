// Alumni application form: options and validation shared by all five design variants.

export const OTHER = "Другое";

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
  org: string; about: string; consent: boolean;
};
export type Field = keyof FormData;
export type Errors = Partial<Record<Field, string>>;

export const EMPTY: FormData = { fio: "", phone: "+996 ", email: "", year: "", faculty: "", specialty: "", specialtyOther: "", org: "", about: "", consent: false };

export const SECTIONS: { id: string; title: string; fields: Field[] }[] = [
  { id: "personal", title: "Личные данные", fields: ["fio", "phone", "email"] },
  { id: "education", title: "Образование", fields: ["year", "faculty", "specialty", "specialtyOther"] },
  { id: "work", title: "Профессиональная деятельность", fields: ["org", "about", "consent"] },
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
  if (need("consent") && !d.consent) e.consent = "Нужно согласие на обработку данных";
  return e;
}
