import type { Response } from "express";
const { AuthRequest } = require("../types/auth-request"); // pakai require
const {
  addTransaction,
  getReport,
  updateTransaction,
  deleteTransaction,
} = require("../services/transaction.service");
const { db } = require("../config/db");

// Ambil semua transaksi
exports.getAllTransactions = async function (
  req: typeof AuthRequest,
  res: Response,
) {
  try {
    const [rows] = await db.query(
      "SELECT id, type, date, qty_kg, price_per_kg, shipping_cost_total, distance_km, (qty_kg * price_per_kg) AS total FROM transactions ORDER BY date DESC",
    );
    res.json(rows);
  } catch (err) {
    console.error("[transaksi] gagal ambil data:", err);
    res.status(500).json({ message: "Gagal ambil transaksi", error: err });
  }
};

// Tambah transaksi
exports.createTransaction = async function (
  req: typeof AuthRequest,
  res: Response,
) {
  const { type, date, qty_kg, price_per_kg, shipping_cost_total, distance_km } =
    req.body;
  const user_id = req.user?.id;

  if (!type || !date || !qty_kg || !price_per_kg || !user_id) {
    return res.status(400).json({ message: "Data tidak lengkap" });
  }

  try {
    await addTransaction(
      type,
      date,
      qty_kg,
      price_per_kg,
      user_id,
      shipping_cost_total ?? null,
      distance_km ?? null,
    );
    res.status(201).json({ message: "Transaksi berhasil ditambahkan" });
  } catch (err) {
    console.error("[transaksi] error tambah:", err);
    res.status(500).json({ message: "Error tambah transaksi", error: err });
  }
};

// Update transaksi
exports.updateTransaction = async function (
  req: typeof AuthRequest,
  res: Response,
) {
  const { id } = req.params;
  const { type, date, qty_kg, price_per_kg, shipping_cost_total, distance_km } =
    req.body;

  if (!type || !date || !qty_kg || !price_per_kg) {
    return res.status(400).json({ message: "Data tidak lengkap" });
  }

  try {
    await db.query(
      "UPDATE transactions SET type = ?, date = ?, qty_kg = ?, price_per_kg = ?, shipping_cost_total = ?, distance_km = ? WHERE id = ?",
      [
        type,
        date,
        qty_kg,
        price_per_kg,
        shipping_cost_total ?? null,
        distance_km ?? null,
        id,
      ],
    );
    res.json({ message: "Transaksi berhasil diupdate" });
  } catch (err) {
    console.error("[transaksi] error update:", err);
    res.status(500).json({ message: "Error update transaksi", error: err });
  }
};

// Hapus transaksi
exports.deleteTransaction = async function (
  req: typeof AuthRequest,
  res: Response,
) {
  const { id } = req.params;
  try {
    await db.query("DELETE FROM transactions WHERE id = ?", [id]);
    res.json({ message: "Transaksi berhasil dihapus" });
  } catch (err) {
    console.error("[transaksi] error hapus:", err);
    res.status(500).json({ message: "Error hapus transaksi", error: err });
  }
};

// Laporan transaksi
exports.report = async function (req: typeof AuthRequest, res: Response) {
  const { period } = req.params; // daily, weekly, monthly
  try {
    const data = await getReport(period as "daily" | "weekly" | "monthly");
    res.json(data);
  } catch (err) {
    console.error("[transaksi] error laporan:", err);
    res.status(500).json({ message: "Error ambil laporan", error: err });
  }
};
