const PDFDocument = require("pdfkit");

function generatePDFReport(rows: any[], period: string): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ margin: 50 });
    const buffers: Buffer[] = [];

    doc.on("data", buffers.push.bind(buffers));
    doc.on("end", () => resolve(Buffer.concat(buffers)));

    // Judul
    doc.fontSize(18).text("PadiBook V.1", { align: "center" });
    doc.fontSize(14).text(`Laporan Transaksi - ${period}`, { underline: true });
    doc.moveDown();

    // Header tabel
    doc.fontSize(12).text("No   Type       Total Rp       Total Kg");
    doc.moveTo(50, doc.y).lineTo(550, doc.y).stroke();
    doc.moveDown(0.5);

    // Isi tabel
    rows.forEach((row, i) => {
      doc.text(
        `${i + 1}.   ${row.type.toUpperCase()}   Rp ${Number(
          row.total_rp
        ).toLocaleString()}   ${Number(row.total_kg).toFixed(2)} kg`
      );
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

    // Ringkasan
    doc.moveDown().fontSize(14).text("Ringkasan Laporan:");
    doc
      .fontSize(12)
      .text(
        `Total Pembelian : Rp ${total_buy.toLocaleString()} (${total_buy_kg} kg)`
      );
    doc.text(
      `Total Penjualan : Rp ${total_sell.toLocaleString()} (${total_sell_kg} kg)`
    );
    doc.text(
      `Laba/Rugi       : Rp ${profit_loss.toLocaleString()} (${
        profit_loss >= 0 ? "Untung" : "Rugi"
      })`
    );
    doc.text(`Stok Saat Ini   : ${stock_kg} kg`);

    doc.end();
  });
}

module.exports = { generatePDFReport };
