const ExcelJS = require("exceljs");

async function generateExcelReport(
  rows: any[],
  period: string
): Promise<Buffer> {
  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet(`Report ${period}`);

  // Header tabel
  sheet.columns = [
    { header: "No", key: "no", width: 5 },
    { header: "Type", key: "type", width: 15 },
    { header: "Total Rp", key: "total_rp", width: 20 },
    { header: "Total Kg", key: "total_kg", width: 15 },
  ];

  // Isi tabel
  rows.forEach((row, i) => {
    sheet.addRow({
      no: i + 1,
      type: row.type.toUpperCase(),
      total_rp: row.total_rp,
      total_kg: row.total_kg,
    });
  });

  // Hitung ringkasan
  let total_buy = 0,
    total_sell = 0,
    total_buy_kg = 0,
    total_sell_kg = 0;
  rows.forEach((r) => {
    const type = r.type?.toLowerCase();
    const totalRp = Number(r.total_rp) || 0;
    const totalKg = Number(r.total_kg) || 0;
    if (type === "buy") {
      total_buy += totalRp;
      total_buy_kg += totalKg;
    } else if (type === "sell") {
      total_sell += totalRp;
      total_sell_kg += totalKg;
    }
  });
  const profit_loss = total_sell - total_buy;
  const stock_kg = total_buy_kg - total_sell_kg;

  // Tambahkan ringkasan
  sheet.addRow({});
  sheet.addRow({ type: "Ringkasan" });
  sheet.addRow({
    type: "Total Pembelian",
    total_rp: total_buy,
    total_kg: total_buy_kg,
  });
  sheet.addRow({
    type: "Total Penjualan",
    total_rp: total_sell,
    total_kg: total_sell_kg,
  });
  sheet.addRow({
    type: "Laba/Rugi",
    total_rp: profit_loss,
    total_kg: profit_loss >= 0 ? "Untung" : "Rugi",
  });
  sheet.addRow({ type: "Stok Saat Ini", total_kg: stock_kg });

  return await workbook.xlsx.writeBuffer();
}

module.exports = { generateExcelReport };
