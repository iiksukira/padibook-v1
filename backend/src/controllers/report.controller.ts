const { Request, Response } = require("express");
const db = require("../config/db").db;
const { generateExcelReport } = require("../utils/exportExcel");
const { generatePDFReport } = require("../utils/exportPDF");

exports.exportReport = async function (
  req: typeof Request,
  res: typeof Response
) {
  const { period, format } = req.params;

  let days = 1;
  if (period === "weekly") days = 7;
  if (period === "monthly") days = 30;

  try {
    const [rows] = await db.query(
      `SELECT date, type, qty_kg, price_per_kg, (qty_kg * price_per_kg) AS total
       FROM transactions 
       WHERE date >= DATE_SUB(CURDATE(), INTERVAL ? DAY)`,
      [days]
    );

    if (format === "excel") {
      const buffer = await generateExcelReport(rows, period);
      res.setHeader(
        "Content-Type",
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
      );
      res.setHeader(
        "Content-Disposition",
        `attachment; filename=report-${period}.xlsx`
      );
      return res.end(buffer);
    }

    if (format === "pdf") {
      const buffer = await generatePDFReport(rows, period);
      res.setHeader("Content-Type", "application/pdf");
      res.setHeader(
        "Content-Disposition",
        `attachment; filename=report-${period}.pdf`
      );
      return res.end(buffer);
    }

    res.status(400).json({ message: "Format tidak valid" });
  } catch (err) {
    console.error("[report] error export:", err);
    res.status(500).json({ message: "Error export laporan", error: err });
  }
};

exports.report = async function (req: typeof Request, res: typeof Response) {
  const { period } = req.params;

  let days = 1;
  if (period === "weekly") days = 7;
  if (period === "monthly") days = 30;

  try {
    const [rows] = await db.query(
      `SELECT LOWER(type) AS type, SUM(qty_kg * price_per_kg) AS total
   FROM transactions
   WHERE date >= DATE_SUB(NOW(), INTERVAL ? DAY)
     AND status = 'active' -- jika ada
     AND is_deleted = 0    -- jika ada
   GROUP BY LOWER(type)`,
      [days]
    );

    let total_buy = 0;
    let total_sell = 0;
    let total_buy_kg = 0;
    let total_sell_kg = 0;

    rows.forEach((r: { type: string; total_rp: number; total_kg: number }) => {
      if (r.type === "buy") {
        total_buy += r.total_rp || 0;
        total_buy_kg += r.total_kg || 0;
      }
      if (r.type === "sell") {
        total_sell += r.total_rp || 0;
        total_sell_kg += r.total_kg || 0;
      }
    });

    const profit_loss = total_sell - total_buy;
    const stock_kg = total_buy_kg - total_sell_kg;

    res.json({
      total_buy,
      total_sell,
      profit_loss,
      total_buy_kg,
      total_sell_kg,
      stock_kg,
    });
  } catch (err) {
    console.error("[report] error summary:", err);
    res
      .status(500)
      .json({ message: "Error ambil laporan", error: String(err) });
  }
};
