const ExcelJS = require("exceljs");

exports.generateExcelReport = async function (data: any[], period: string) {
  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet("Report");

  sheet.columns = [
    { header: "Tanggal", key: "date", width: 15 },
    { header: "Jenis", key: "type", width: 10 },
    { header: "Qty (kg)", key: "qty_kg", width: 15 },
    { header: "Harga/kg", key: "price_per_kg", width: 15 },
    { header: "Total", key: "total", width: 15 },
  ];

  data.forEach((row: any) => sheet.addRow(row));

  const buffer = await workbook.xlsx.writeBuffer();
  return buffer;
};
