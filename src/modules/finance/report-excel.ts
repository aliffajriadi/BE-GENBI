import ExcelJS from "exceljs";
import type { Report } from "./report.js";

// Laporan keuangan format akuntansi: Ringkasan, Buku Kas Umum, Rekap Tagihan. Siap cetak A4.
const NAVY = "FF1E3A8A";
const LIGHT = "FFF1F5F9";
const RP = '_("Rp"* #,##0_);_("Rp"* (#,##0);_("Rp"* "-"_);_(@_)';
const thin = { style: "thin" as const, color: { argb: "FFCBD5E1" } };
const box = { top: thin, left: thin, bottom: thin, right: thin };
// exceljs menulis Date sebagai UTC; geser ke WIB supaya tanggal di sel sesuai.
const wib = (d: Date) => new Date(d.getTime() + 7 * 3_600_000);
const dateId = (d: Date) => d.toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Jakarta" });

function kop(ws: ExcelJS.Worksheet, r: Report, title: string, cols: number) {
  const lines: [string, Partial<ExcelJS.Font>][] = [
    [r.org.toUpperCase(), { bold: true, size: 14, color: { argb: NAVY } }],
    [`${title} · ${r.kasName}`, { bold: true, size: 12 }],
    [`Periode ${dateId(r.from)} s.d. ${dateId(r.to)}`, { size: 10, color: { argb: "FF64748B" } }],
  ];
  lines.forEach(([text, font], i) => {
    ws.mergeCells(i + 1, 1, i + 1, cols);
    const c = ws.getCell(i + 1, 1);
    c.value = text;
    c.font = font;
    c.alignment = { horizontal: "center" };
  });
  for (let i = 1; i <= cols; i++) ws.getCell(3, i).border = { bottom: { style: "medium", color: { argb: NAVY } } };
  ws.addRow([]);
}

function header(ws: ExcelJS.Worksheet, values: string[]) {
  const row = ws.addRow(values);
  row.height = 22;
  row.eachCell((c) => {
    c.font = { bold: true, color: { argb: "FFFFFFFF" } };
    c.fill = { type: "pattern", pattern: "solid", fgColor: { argb: NAVY } };
    c.alignment = { vertical: "middle", horizontal: "center", wrapText: true };
    c.border = box;
  });
  return row;
}

function signatures(ws: ExcelJS.Worksheet, r: Report, leftCol: number, rightCol: number) {
  ws.addRow([]);
  const place = ws.addRow([]);
  place.getCell(rightCol).value = `Dicetak ${dateId(r.printedAt)}`;
  const titles = ws.addRow([]);
  titles.getCell(leftCol).value = r.signers[0].title;
  titles.getCell(rightCol).value = r.signers[1].title;
  ws.addRow([]); ws.addRow([]); ws.addRow([]);
  const names = ws.addRow([]);
  names.getCell(leftCol).value = r.signers[0].name ?? "(..............................)";
  names.getCell(rightCol).value = r.signers[1].name ?? "(..............................)";
  names.getCell(leftCol).font = names.getCell(rightCol).font = { bold: true, underline: true };
}

function pageSetup(ws: ExcelJS.Worksheet, landscape: boolean, headerRow?: number) {
  ws.pageSetup = { paperSize: 9, orientation: landscape ? "landscape" : "portrait", fitToPage: true, fitToWidth: 1, fitToHeight: 0, margins: { left: 0.5, right: 0.5, top: 0.6, bottom: 0.6, header: 0.3, footer: 0.3 } };
  if (headerRow) ws.pageSetup.printTitlesRow = `${headerRow}:${headerRow}`;
  ws.headerFooter = { oddFooter: "&L&8&K64748BLaporan Keuangan GenBI&R&8&K64748BHalaman &P dari &N" };
}

function summarySheet(wb: ExcelJS.Workbook, r: Report) {
  const ws = wb.addWorksheet("Ringkasan", { views: [{ showGridLines: false }] });
  ws.columns = [{ width: 6 }, { width: 44 }, { width: 22 }];
  kop(ws, r, "Laporan Arus Kas", 3);
  header(ws, ["No", "Uraian", "Jumlah"]);
  const line = (no: string, label: string, value: number | null, style: "section" | "item" | "total" | "grand" = "item") => {
    const row = ws.addRow([no, label, value]);
    row.getCell(3).numFmt = RP;
    row.eachCell({ includeEmpty: true }, (c) => (c.border = box));
    if (style === "section") row.eachCell({ includeEmpty: true }, (c) => { c.font = { bold: true }; c.fill = { type: "pattern", pattern: "solid", fgColor: { argb: LIGHT } }; });
    if (style === "item") row.getCell(2).alignment = { indent: 2 };
    if (style === "total") row.font = { bold: true };
    if (style === "grand") row.eachCell({ includeEmpty: true }, (c) => { c.font = { bold: true, color: { argb: "FFFFFFFF" } }; c.fill = { type: "pattern", pattern: "solid", fgColor: { argb: NAVY } }; });
  };
  line("A", "Saldo awal periode", r.opening, "total");
  line("B", "PENERIMAAN", null, "section");
  r.inByCategory.forEach((c, i) => line(`B.${i + 1}`, c.category, c.amount));
  line("", "Jumlah penerimaan", r.totalIn, "total");
  line("C", "PENGELUARAN", null, "section");
  r.outByCategory.forEach((c, i) => line(`C.${i + 1}`, c.category, c.amount));
  line("", "Jumlah pengeluaran", r.totalOut, "total");
  line("D", r.totalIn >= r.totalOut ? "Surplus periode (B − C)" : "Defisit periode (B − C)", r.totalIn - r.totalOut, "total");
  line("E", "SALDO AKHIR PERIODE (A + D)", r.closing, "grand");
  signatures(ws, r, 2, 3);
  pageSetup(ws, false);
}

function ledgerSheet(wb: ExcelJS.Workbook, r: Report) {
  const ws = wb.addWorksheet("Buku Kas Umum", { views: [{ state: "frozen", ySplit: 5, showGridLines: false }] });
  ws.columns = [{ width: 5 }, { width: 11 }, { width: 13 }, { width: 46 }, { width: 18 }, { width: 17 }, { width: 17 }, { width: 18 }];
  kop(ws, r, "Buku Kas Umum", 8);
  header(ws, ["No", "No. Bukti", "Tanggal", "Uraian", "Kategori", "Debit (Masuk)", "Kredit (Keluar)", "Saldo"]);
  const money = (row: ExcelJS.Row) => [6, 7, 8].forEach((i) => (row.getCell(i).numFmt = RP));
  const open = ws.addRow(["", "", wib(r.from), "Saldo awal", "", null, null, r.opening]);
  open.font = { italic: true };
  r.rows.forEach((x, i) => {
    const row = ws.addRow([i + 1, x.no, wib(x.date), x.description, x.category, x.in || null, x.out || null, x.balance]);
    if (i % 2) row.eachCell({ includeEmpty: true }, (c) => (c.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFF8FAFC" } }));
  });
  const total = ws.addRow(["", "", "", "JUMLAH", "", r.totalIn, r.totalOut, r.closing]);
  for (let n = 6; n <= ws.rowCount; n++) {
    const row = ws.getRow(n);
    money(row);
    row.getCell(3).numFmt = "dd/mm/yyyy";
    row.getCell(1).alignment = row.getCell(2).alignment = row.getCell(3).alignment = { horizontal: "center" };
    row.getCell(4).alignment = { wrapText: true, vertical: "top" };
    row.eachCell({ includeEmpty: true }, (c) => (c.border = box));
  }
  total.eachCell({ includeEmpty: true }, (c) => { c.font = { bold: true }; c.border = { ...box, top: { style: "thin" }, bottom: { style: "double" } }; c.fill = { type: "pattern", pattern: "solid", fgColor: { argb: LIGHT } }; });
  ws.autoFilter = { from: { row: 5, column: 1 }, to: { row: 5, column: 8 } };
  signatures(ws, r, 4, 7);
  pageSetup(ws, true, 5);
}

function billsSheet(wb: ExcelJS.Workbook, r: Report, bills: NonNullable<Report["bills"]>) {
  const cols = bills.columns;
  const ws = wb.addWorksheet("Rekap Tagihan", { views: [{ state: "frozen", ySplit: 5, xSplit: 2, showGridLines: false }] });
  ws.columns = [{ width: 5 }, { width: 28 }, ...cols.map(() => ({ width: 14 })), { width: 15 }, { width: 17 }];
  const width = cols.length + 4;
  kop(ws, r, "Rekap Tagihan Anggota", width);
  header(ws, ["No", "Nama anggota", ...cols.map((c) => c.label), "Denda", "Tunggakan"]).height = 34;
  const COLOR: Record<string, string> = { Lunas: "FF15803D", Menunggu: "FFB45309", Belum: "FF64748B", Menunggak: "FFB91C1C" };
  bills.members.forEach((m, i) => {
    const row = ws.addRow([i + 1, m.name, ...cols.map((c) => m.cells[c.key] ?? "–"), m.fine || null, m.owed || null]);
    row.eachCell({ includeEmpty: true }, (c, n) => {
      c.border = box;
      if (n > 2 && n <= cols.length + 2) { c.alignment = { horizontal: "center" }; c.font = { color: { argb: COLOR[String(c.value)] ?? "FF94A3B8" }, bold: c.value === "Menunggak" }; }
    });
    row.getCell(cols.length + 3).numFmt = row.getCell(cols.length + 4).numFmt = RP;
    row.getCell(1).alignment = { horizontal: "center" };
  });
  const total = ws.addRow(["", "JUMLAH", ...cols.map((c) => `${bills.members.filter((m) => m.cells[c.key] === "Lunas").length}/${bills.members.filter((m) => m.cells[c.key]).length} lunas`), bills.members.reduce((s, m) => s + m.fine, 0), bills.members.reduce((s, m) => s + m.owed, 0)]);
  total.eachCell({ includeEmpty: true }, (c) => { c.font = { bold: true }; c.border = { ...box, bottom: { style: "double" } }; c.fill = { type: "pattern", pattern: "solid", fgColor: { argb: LIGHT } }; c.alignment = { horizontal: "center" }; });
  total.getCell(cols.length + 3).numFmt = total.getCell(cols.length + 4).numFmt = RP;
  if (!bills.members.length) ws.addRow(["", "Tidak ada tagihan yang jatuh tempo di periode ini."]);
  pageSetup(ws, true, 5);
}

export async function reportWorkbook(r: Report) {
  const wb = new ExcelJS.Workbook();
  wb.creator = "GenBI";
  wb.created = r.printedAt;
  summarySheet(wb, r);
  ledgerSheet(wb, r);
  if (r.bills) billsSheet(wb, r, r.bills);
  return wb;
}
