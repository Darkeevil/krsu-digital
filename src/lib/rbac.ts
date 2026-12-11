// RBAC matrix. Pure module (no server deps) so it is unit-tested and rendered on /admin/roles.
export const ROLES = ["super_admin", "university_admin", "it_admin", "content_editor", "faculty_editor", "admissions_manager", "alumni_manager", "career_manager", "event_manager", "moderator", "employer", "mentor", "verified_alumni", "student", "public"] as const;
export type Role = (typeof ROLES)[number];

export const ROLE_LABEL: Record<Role, string> = {
  super_admin: "Super Admin", university_admin: "Администратор университета", it_admin: "IT-администратор", content_editor: "Редактор контента", faculty_editor: "Редактор института",
  admissions_manager: "Менеджер приёмной комиссии", alumni_manager: "Менеджер Ассоциации", career_manager: "Менеджер карьерного центра", event_manager: "Менеджер мероприятий",
  moderator: "Модератор", employer: "Работодатель", mentor: "Наставник", verified_alumni: "Подтверждённый выпускник", student: "Студент", public: "Гость",
};

export const PERMS = ["admin.access", "content.edit", "content.publish", "content.faculty", "alumni.applications", "alumni.directory", "alumni.export", "vacancy.moderate", "vacancy.submit", "event.manage", "event.register", "mentorship.request", "mentorship.respond", "audit.view", "settings.manage", "demo.reset"] as const;
export type Perm = (typeof PERMS)[number];

const ALL = [...PERMS];
const base: Perm[] = ["event.register"];
export const MATRIX: Record<Role, Perm[]> = {
  super_admin: ALL,
  university_admin: ["admin.access", "content.edit", "content.publish", "alumni.applications", "alumni.directory", "vacancy.moderate", "event.manage", "audit.view", "settings.manage", "demo.reset", ...base],
  it_admin: ["admin.access", "audit.view", "settings.manage", "demo.reset"],
  content_editor: ["admin.access", "content.edit", ...base],
  faculty_editor: ["admin.access", "content.faculty", ...base],
  admissions_manager: ["admin.access", "content.edit", ...base],
  alumni_manager: ["admin.access", "alumni.applications", "alumni.directory", "event.manage", ...base],
  career_manager: ["admin.access", "vacancy.moderate", "event.manage", ...base],
  event_manager: ["admin.access", "event.manage", ...base],
  moderator: ["admin.access", "vacancy.moderate", ...base],
  employer: ["vacancy.submit", ...base],
  mentor: ["alumni.directory", "mentorship.respond", "vacancy.submit", "mentorship.request", ...base],
  verified_alumni: ["alumni.directory", "vacancy.submit", "mentorship.request", ...base],
  student: ["mentorship.request", ...base],
  public: [],
};
// alumni.export intentionally only for super_admin: no bulk personal-data export for regular users.

export const can = (role: Role | undefined, perm: Perm) => !!role && MATRIX[role]?.includes(perm);
