const db = require("../config/db").db;

exports.addTransaction = async function (
  type: "buy" | "sell",
  date: string,
  qty_kg: number,
  price_per_kg: number,
  user_id: number,
  shipping_cost_total: number | null,
  distance_km: number | null,
) {
  // Insert transaksi dengan kolom total
  await db.query(
    "INSERT INTO transactions (type, date, qty_kg, price_per_kg, shipping_cost_total, distance_km, user_id) VALUES (?, ?, ?, ?, ?, ?, ?)",
    [
      type,
      date,
      qty_kg,
      price_per_kg,
      shipping_cost_total,
      distance_km,
      user_id,
    ],
  );

  // Update stok otomatis (gabung qty kalau tanggal sama)
  if (type === "buy") {
    await db.query(
      `INSERT INTO stock (date, qty_in, qty_out) VALUES (?, ?, 0)
       ON DUPLICATE KEY UPDATE qty_in = qty_in + VALUES(qty_in)`,
      [date, qty_kg],
    );
  } else {
    await db.query(
      `INSERT INTO stock (date, qty_in, qty_out) VALUES (?, 0, ?)
       ON DUPLICATE KEY UPDATE qty_out = qty_out + VALUES(qty_out)`,
      [date, qty_kg],
    );
  }
};

exports.getReport = async function (period: "daily" | "weekly" | "monthly") {
  let days = 1;
  if (period === "weekly") days = 7;
  if (period === "monthly") days = 30;

  const [rows]: any = await db.query(
    `SELECT 
       SUM(CASE WHEN type='buy' THEN total ELSE 0 END) AS total_buy,
       SUM(CASE WHEN type='sell' THEN total ELSE 0 END) AS total_sell,
       SUM(CASE WHEN type='sell' THEN total ELSE 0 END) - 
       SUM(CASE WHEN type='buy' THEN total ELSE 0 END) AS profit_loss
     FROM transactions
     WHERE date >= DATE_SUB(CURDATE(), INTERVAL ? DAY)`,
    [days],
  );
  return rows[0];
};
