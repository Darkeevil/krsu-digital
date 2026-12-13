import ExcelJS from "exceljs";
import { COLUMNS, type Application } from "./alumniForm";

const WIDTH: Record<string, number> = { "ФИО": 30, "Email": 28, "Факультет / институт": 36, "Специальность": 30, "Место работы": 30, "Доп. информация": 45, "Дата заявки": 20 };

/** One Excel table (filters, banded rows, frozen header) with every column of every application. */
export async function toXlsx(apps: Application[], cols = COLUMNS): Promise<Buffer> {
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet("Заявки", { views: [{ state: "frozen", ySplit: 1 }] });
  ws.addTable({
    name: "Заявки", ref: "A1", headerRow: true,
    style: { theme: "TableStyleMedium2", showRowStripes: true },
    columns: cols.map(([name]) => ({ name, filterButton: true })),
    rows: apps.map((a) => cols.map(([, get]) => get(a))),
  });
  ws.columns.forEach((c, i) => { c.width = WIDTH[cols[i][0]] ?? Math.max(12, cols[i][0].length + 4); c.alignment = { vertical: "top", wrapText: true }; });
  return Buffer.from(await wb.xlsx.writeBuffer());
}
