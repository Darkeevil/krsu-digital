// Integration boundary. Every external university system sits behind one of these interfaces.
// The demo ships only mocks: nothing here talks to a real KRSU system (access not granted, see
// docs/INTEGRATION_PLAN.md). A production adapter implements the same interface and is chosen by env.
import "server-only";

export type StudentRecord = { studentId: string; name: string; program: string; course: number };
export type GraduateCheck = { matched: boolean; graduationYear?: number; unit?: string };

/** Student cabinet / LMS (today: student.krsu.kg). Read-only; SSO in production. */
export interface StudentPortal { profile(studentId: string): Promise<StudentRecord | null>; schedule(studentId: string): Promise<{ day: string; title: string; room: string }[]> }
/** Graduate registry used by alumni_manager to verify applications. Must return a yes/no match, never the full record. */
export interface GraduateRegistry { check(input: { name: string; year: number; unit: string }): Promise<GraduateCheck> }
/** Transactional email/SMS (application status, event tickets). */
export interface Notifier { send(to: string, template: string, vars: Record<string, string>): Promise<{ id: string }> }
/** Endowment fund donations — the fund's own payment provider. The demo never accepts money. */
export interface Donations { checkoutUrl(projectId: string, amount: number): Promise<string> }

export const mockStudentPortal: StudentPortal = {
  async profile(id) { return { studentId: id, name: "Студент Демо", program: "Прикладная информатика (демо)", course: 3 }; },
  async schedule() { return [{ day: "Пн", title: "Базы данных (демо)", room: "А-301" }, { day: "Ср", title: "Английский язык (демо)", room: "Б-112" }]; },
};
export const mockGraduateRegistry: GraduateRegistry = {
  // Demo heuristic only: real verification is a manual check by the Association (see ADMIN_GUIDE).
  async check({ year, unit }) { return year >= 1995 && year <= 2026 ? { matched: true, graduationYear: year, unit } : { matched: false }; },
};
export const mockNotifier: Notifier = { async send(_to, template) { return { id: `demo-${template}-${Date.now()}` }; } }; // never sends
export const mockDonations: Donations = { async checkoutUrl() { throw new Error("Демо: приём пожертвований отключён"); } };
