import { describe, expect, it } from "vitest";
import { EMPTY, FACULTIES, OTHER, formatPhone, sanitize, validate, type FormData } from "@/lib/alumniForm";

const ok: FormData = { ...EMPTY, fio: "Иванов Иван", phone: "555 123 456", email: "ivan@example.com", year: "2015", faculty: "Социо-гуманитарный институт", specialty: "Юриспруденция", org: "ООО Пример", position: "Юрист", consent: true };

describe("alumni form", () => {
  it("accepts a complete form", () => expect(validate(ok)).toEqual({}));
  it("flags every required field on an empty form", () =>
    expect(Object.keys(validate(EMPTY)).sort()).toEqual(["consent", "email", "faculty", "fio", "org", "phone", "position", "specialty", "year"]));
  it("needs first and last name", () => expect(validate({ ...ok, fio: "Иван" }).fio).toBeTruthy());
  it("rejects bad email and short phone", () => {
    expect(validate({ ...ok, email: "ivan@" }).email).toBeTruthy();
    expect(validate({ ...ok, phone: "555 12" }).phone).toBeTruthy();
    expect(validate({ ...ok, country: "KZ", phone: "701 234 5678" })).toEqual({});
  });
  it("other faculty requires free text instead of specialty", () => {
    const d = { ...ok, faculty: OTHER, specialty: "" };
    expect(validate(d)).toEqual({ specialtyOther: expect.any(String) });
    expect(validate({ ...d, specialtyOther: "Юридический факультет" })).toEqual({});
  });
  it("server sanitizer falls back to Kyrgyzstan for an unknown country", () => expect(sanitize({ ...ok, country: "XX" }).country).toBe("KG"));
  it("server sanitizer drops unknown keys and non-boolean consents", () => {
    const d = sanitize({ ...ok, consent: "true", admin: 1, fio: "  Иванов Иван  " });
    expect(d.consent).toBe(false);
    expect(d.fio).toBe("Иванов Иван");
    expect("admin" in d).toBe(false);
  });
  it("formats the national part while typing", () => {
    expect(formatPhone("555123456")).toBe("555 123 456");
    expect(formatPhone("+996 555 123 456")).toBe("555 123 456"); // pasted with code
    expect(formatPhone("0555123456")).toBe("555 123 456"); // local 0 prefix
    expect(formatPhone("5551234567")).toBe("555 123 456");
    expect(formatPhone("+7 912 345 67 89", "RU")).toBe("912 345 678 9");
  });
  it("every faculty except Other offers specialties", () =>
    Object.entries(FACULTIES).forEach(([k, v]) => expect(v.length > 0 || k === OTHER).toBe(true)));
});
