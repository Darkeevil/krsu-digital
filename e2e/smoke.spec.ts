import { test, expect, type Page } from "@playwright/test";

const DEMO_LABEL = "Демонстрационная концепция. Не является официальным сайтом КРСУ";

async function loginAs(page: Page, title: string) {
  await page.goto("/login");
  await page.getByRole("button", { name: `Войти как «${title}»` }).click();
  await page.waitForURL((u) => !u.pathname.startsWith("/login"));
}

// Start from the seed state once per run, as an admin would before a presentation.
// Each test gets a fresh browser context (no cookies), so no logout is needed; this also
// keeps the run under the API rate limit (30 mutations/min per IP).
test.beforeAll(async ({ browser }) => {
  const page = await browser.newPage();
  await loginAs(page, "Администратор");
  expect((await page.request.post("/api/demo/reset")).status()).toBe(200);
  await page.close();
});

test("home: demo label, one h1, skip link, noindex @mobile", async ({ page }) => {
  const res = await page.goto("/");
  expect(res?.headers()["x-robots-tag"]).toContain("noindex");
  await expect(page.getByText(DEMO_LABEL).first()).toBeVisible();
  await expect(page.locator("h1")).toHaveCount(1);
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Перейти к содержанию" })).toBeFocused();
});

test("no horizontal overflow at 320px @mobile", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  for (const path of ["/", "/alumni", "/events", "/education", "/admissions", "/alumni/careers"]) {
    await page.goto(path);
    const sw = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(sw, path).toBeLessThanOrEqual(320);
  }
});

test("Ctrl+K search tolerates typos and latin input", async ({ page }) => {
  await page.goto("/");
  await page.keyboard.press("Control+k");
  const box = page.getByRole("combobox", { name: "Поисковый запрос" });
  await expect(box).toBeFocused();
  await box.fill("vypuskniki");
  await expect(page.getByRole("option").first()).toBeVisible();
  await box.fill("педиатрея");
  await expect(page.getByRole("option", { name: /Педиатрия/ }).first()).toBeVisible();
});

test("unknown pages return a real 404", async ({ page }) => {
  expect((await page.goto("/nope"))?.status()).toBe(404);
  expect((await page.goto("/events/nope"))?.status()).toBe(404);
});

test("old krsu.kg URLs redirect to the new structure", async ({ page }) => {
  await page.goto("/molodezh/associaciya-vypusknikov/");
  await expect(page).toHaveURL(/\/alumni$/);
});

test("directory is closed to guests and hides contacts from alumni", async ({ page }) => {
  expect((await page.request.get("/api/directory")).status()).toBe(401);
  await loginAs(page, "Выпускник");
  const body = await (await page.request.get("/api/directory")).text();
  expect(body).not.toMatch(/@example\.org/);
  expect(body).not.toMatch(/"phone"/);
});

test("admin requires sign-in; student cannot approve applications", async ({ page }) => {
  await page.goto("/admin");
  await expect(page).toHaveURL(/\/login\?next=/);
  await loginAs(page, "Студент");
  const r = await page.request.patch("/api/alumni/applications/app-1", { data: { action: "approve" } });
  expect(r.status()).toBe(403);
});

test("event: register, ICS, cancel", async ({ page }) => {
  await loginAs(page, "Выпускник");
  await page.goto("/events/karernaya-yarmarka-krsu");
  await page.getByRole("button", { name: "Зарегистрироваться" }).click();
  await expect(page.getByText("Вы зарегистрированы").first()).toBeVisible();
  const ics = await page.request.get("/api/events/karernaya-yarmarka-krsu/ics");
  expect(await ics.text()).toContain("BEGIN:VCALENDAR");
  const del = await page.request.delete("/api/events/karernaya-yarmarka-krsu/register");
  expect(del.status()).toBe(200);
});

test("cross-origin mutation is rejected (CSRF)", async ({ request }) => {
  const r = await request.post("/api/demo/login", { headers: { origin: "https://evil.example" }, data: { id: "u-admin" } });
  expect(r.status()).toBe(403);
});
