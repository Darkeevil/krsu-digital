// Ассоциация выпускников КРСУ: база заявок в Google-таблице и письма.
// Вставьте этот код в таблицу: Расширения → Apps Script. Настройка — в README.md, раздел «Google-таблица и почта».
//
// · Сайт присылает заявку → новая строка на листе «Заявки» + письмо администратору с Excel-файлом.
// · Галочка «Вступление» → заявителю уходит письмо о приёме.
// · Галочка «Не найден в базе» → заявителю уходит просьба прислать данные и диплом.

const SHEET = "Заявки";
const APPROVE = "Вступление", NOT_FOUND = "Не найден в базе", STATUS = "Письмо заявителю";
const FROM_NAME = "Ассоциация выпускников КРСУ";
const LINKS = '<a href="https://chat.whatsapp.com/KZifIIOHVIKL46iAPH5XnC">WhatsApp</a> и <a href="https://t.me/alumniassociation312">Telegram</a>';

/** Запустите один раз: создаёт лист, включает реакцию на галочки и запрашивает разрешения. */
function setup() {
  const ss = SpreadsheetApp.getActive();
  if (!ss.getSheetByName(SHEET)) ss.insertSheet(SHEET);
  if (!ScriptApp.getProjectTriggers().some((t) => t.getHandlerFunction() === "onTick"))
    ScriptApp.newTrigger("onTick").forSpreadsheet(ss).onEdit().create();
  MailApp.getRemainingDailyQuota(); // asks for the mail permission now, not on the first application
}

/** Приём заявки с сайта. */
function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const p = JSON.parse(e.postData.contents);
    if (p.adminEmail) PropertiesService.getScriptProperties().setProperty("ADMIN_EMAIL", p.adminEmail);
    const sh = SpreadsheetApp.getActive().getSheetByName(SHEET);
    if (sh.getLastRow() === 0) {
      sh.appendRow(["№"].concat(Object.keys(p.fields), [APPROVE, NOT_FOUND, STATUS]));
      sh.setFrozenRows(1);
      sh.getRange(1, 1, 1, sh.getLastColumn()).setFontWeight("bold").setBackground("#dfe6fb");
    }
    const head = header_(sh);
    Object.keys(p.fields).filter((k) => head.indexOf(k) < 0).forEach((k) => { // a field added to the form later
      sh.getRange(1, head.length + 1).setValue(k).setFontWeight("bold");
      head.push(k);
    });
    const ids = sh.getLastRow() > 1 ? sh.getRange(2, 1, sh.getLastRow() - 1, 1).getValues().map((r) => Number(r[0]) || 0) : [];
    const id = Math.max(0, ...ids) + 1;
    // "'" keeps "+996 …" as text and stops anything typed as a formula ("=…") from running
    const text = (v) => (/^[=+\-@]/.test(String(v)) ? "'" + v : v);
    sh.appendRow(head.map((h) => (h === "№" ? id : h === APPROVE || h === NOT_FOUND ? false : text(p.fields[h] ?? ""))));
    const r = sh.getLastRow();
    [APPROVE, NOT_FOUND].forEach((h) => sh.getRange(r, head.indexOf(h) + 1).insertCheckboxes());
    const note = (t) => sh.getRange(r, head.indexOf(STATUS) + 1).setValue(`Администратору (${adminEmail_() || "адрес не задан"}): ${t} ${now_()}`);

    const admin = adminEmail_();
    if (!admin) note("ADMIN_EMAIL не задан в настройках сайта, письмо не отправлено");
    else {
      try { // the row is saved; a mail error must not make the site resend it
        const rows = Object.keys(p.fields).map((k) => `<tr><td style="padding:4px 12px 4px 0;color:#666;vertical-align:top">${esc_(k)}</td><td style="padding:4px 0">${esc_(p.fields[k]) || "—"}</td></tr>`).join("");
        MailApp.sendEmail({
          to: admin, name: FROM_NAME,
          subject: `Новая заявка №${id}: ${p.fields["ФИО"] || ""}`,
          htmlBody: `<p><b>Новая заявка №${id}</b> в Ассоциацию выпускников КРСУ.</p><table style="border-collapse:collapse;font:14px Arial">${rows}</table>` +
            `<p style="color:#666">Excel-файл — во вложении. Все заявки: <a href="${SpreadsheetApp.getActive().getUrl()}">таблица</a>.</p>`,
          attachments: [Utilities.newBlob(Utilities.base64Decode(p.xlsx), "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", p.fileName)],
        });
        note("письмо отправлено");
      } catch (err) { note("ошибка отправки: " + err); }
    }
    return json_({ ok: true, id });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

/** Галочка в «Вступление» или «Не найден в базе» → письмо заявителю (один раз на каждый вид). */
function onTick(e) {
  const sh = e.range.getSheet();
  if (sh.getName() !== SHEET || e.range.getRow() < 2 || e.range.getNumRows() !== 1 || e.range.getNumColumns() !== 1) return;
  const head = header_(sh), col = head[e.range.getColumn() - 1];
  if ((col !== APPROVE && col !== NOT_FOUND) || e.range.getValue() !== true) return;
  const row = e.range.getRow(); const get = (h) => (head.indexOf(h) < 0 ? "" : String(sh.getRange(row, head.indexOf(h) + 1).getValue()).trim());
  const status = sh.getRange(row, head.indexOf(STATUS) + 1), done = String(status.getValue());
  const kind = col === APPROVE ? "Принят" : "Не найден", to = get("Email");
  if (done.split("\n").some((l) => l.indexOf(kind + " (") === 0 && l.indexOf("): письмо отправлено") > 0)) return; // already sent
  const note = (t) => status.setValue([done, `${kind} (${to}): ${t} ${now_()}`].filter(Boolean).join("\n"));

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to)) return note("нет корректного email, письмо не отправлено");
  const name = esc_(get("ФИО").split(/\s+/)[1] || get("ФИО"));
  const sign = `<p>С уважением,<br>${FROM_NAME}</p>`;
  const mail = col === APPROVE ? {
    subject: "Вы приняты в Ассоциацию выпускников КРСУ",
    htmlBody: `<p>Здравствуйте, ${name}!</p><p>Ваша заявка на вступление в Ассоциацию выпускников КРСУ одобрена. Добро пожаловать в сообщество выпускников!</p>` +
      `<p>Новости и мероприятия Ассоциации — в наших чатах: ${LINKS}.</p>${sign}`,
  } : {
    subject: "Заявка в Ассоциацию выпускников КРСУ: нужны данные и диплом",
    htmlBody: `<p>Здравствуйте, ${name}!</p><p>Спасибо за заявку на вступление в Ассоциацию выпускников КРСУ. К сожалению, нам не удалось найти вас в базе выпускников по данным из анкеты.</p>` +
      `<p>Пожалуйста, ответьте на это письмо: укажите ФИО (и прежнюю фамилию, если она менялась), год выпуска, факультет и специальность и приложите скан или фото диплома КРСУ.</p>${sign}`,
  };
  const admin = adminEmail_();
  try {
    MailApp.sendEmail(Object.assign({ to, name: FROM_NAME }, admin ? { replyTo: admin } : {}, mail));
    note("письмо отправлено");
  } catch (err) { note("ошибка отправки: " + err); }
}

function header_(sh) { return sh.getRange(1, 1, 1, Math.max(1, sh.getLastColumn())).getValues()[0].map(String); }
function now_() { return Utilities.formatDate(new Date(), "Asia/Bishkek", "dd.MM.yyyy HH:mm"); }
function adminEmail_() { return PropertiesService.getScriptProperties().getProperty("ADMIN_EMAIL") || ""; }
function esc_(s) { return String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]); }
function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
