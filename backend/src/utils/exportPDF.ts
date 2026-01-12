const PDFDocument = require("pdfkit");

exports.generatePDFReport = async function (data: any[], period: string) {
  const doc = new PDFDocument();
  const buffers: Buffer[] = [];

  doc.on("data", buffers.push.bind(buffers));
  doc.on("end", () => {});

  doc.fontSize(18).text(`Laporan Transaksi (${period})`, { align: "center" });
  doc.moveDown();

  data.forEach((row: any) => {
    doc
      .fontSize(12)
      .text(
        `${row.date} | ${row.type} | ${row.qty_kg} kg | Rp${row.price_per_kg}/kg | Total: Rp${row.total}`
      );
  });

  doc.end();
  return Buffer.concat(buffers);
};
