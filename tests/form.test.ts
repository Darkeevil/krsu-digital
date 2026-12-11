import { describe, expect, it } from "vitest";
import { EMPTY, FACULTIES, OTHER, formatPhone, validate, type FormData } from "@/lib/alumniForm";

const ok: FormData = { ...EMPTY, fio: "Иванов Иван", phone: "+996 555 123 456", email: "ivan@example.com", year: "2015", faculty: "Социо-гуманитарный институт", specialty: "Юриспруденция", org: "ООО Пример", consent: true };

describe("alumni form", () => {
  it("accepts a complete form", () => expect(validate(ok)).toEqual({}));
  it("flags every required field on an empty form", () =>
    expect(Object.keys(validate(EMPTY)).sort()).toEqual(["consent", "email", "faculty", "fio", "org", "phone", "specialty", "year"]));
  it("needs first and last name", () => expect(validate({ ...ok, fio: "Иван" }).fio).toBeTruthy());
  it("rejects bad email and short phone", () => {
    expect(validate({ ...ok, email: "ivan@" }).email).toBeTruthy();
    expect(validate({ ...ok, phone: "+996 555" }).phone).toBeTruthy();
  });
  it("other faculty requires free text instead of specialty", () => {
    const d = { ...ok, faculty: OTHER, specialty: "" };
    expect(validate(d)).toEqual({ specialtyOther: expect.any(String) });
    expect(validate({ ...d, specialtyOther: "Юридический факультет" })).toEqual({});
  });
  it("formats Kyrgyz numbers while typing", () => {
    expect(formatPhone("996555123456")).toBe("+996 555 123 456");
    expect(formatPhone("+996 55")).toBe("+996 55");
    expect(formatPhone("+7 912")).toBe("+7912");
  });
  it("every faculty except Other offers specialties", () =>
    Object.entries(FACULTIES).forEach(([k, v]) => expect(v.length > 0 || k === OTHER).toBe(true)));
});
