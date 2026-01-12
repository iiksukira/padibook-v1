import type { Request, Response } from "express";
const db = require("../config/db").db;
const bcrypt = require("bcrypt");

// Ambil semua user
exports.getAllUsers = async (req: Request, res: Response) => {
  try {
    const [rows] = await db.query(
      "SELECT id, username, role, created_at FROM users"
    );
    res.json(rows);
  } catch (err) {
    console.error("[users] error getAll:", err);
    res.status(500).json({ message: "Error ambil user", error: String(err) });
  }
};

// Tambah user baru
exports.createUser = async (req: Request, res: Response) => {
  const { username, password, role } = req.body;

  if (!username || !password) {
    return res
      .status(400)
      .json({ message: "Username dan password wajib diisi" });
  }

  try {
    const hashedPassword = await bcrypt.hash(password, 10);

    await db.query(
      "INSERT INTO users (username, password, role) VALUES (?, ?, ?)",
      [username, hashedPassword, role || "Viewer"]
    );

    res.status(201).json({ message: "User berhasil ditambahkan" });
  } catch (err) {
    console.error("[users] error create:", err);
    res.status(500).json({ message: "Error tambah user", error: String(err) });
  }
};

// Update user
exports.updateUser = async (req: Request, res: Response) => {
  const { id } = req.params;
  const { username, role } = req.body;

  try {
    await db.query("UPDATE users SET username = ?, role = ? WHERE id = ?", [
      username,
      role,
      id,
    ]);

    res.json({ message: "User berhasil diupdate" });
  } catch (err) {
    console.error("[users] error update:", err);
    res.status(500).json({ message: "Error update user", error: String(err) });
  }
};

// Toggle status aktif/nonaktif → sementara dinonaktifkan karena kolom `is_active` belum ada
exports.toggleUserStatus = async (req: Request, res: Response) => {
  res
    .status(400)
    .json({
      message:
        "Fitur aktif/nonaktif belum tersedia. Tambahkan kolom is_active di tabel users.",
    });
};

// Hapus user
exports.deleteUser = async (req: Request, res: Response) => {
  const { id } = req.params;

  try {
    await db.query("DELETE FROM users WHERE id = ?", [id]);
    res.json({ message: "User berhasil dihapus" });
  } catch (err) {
    console.error("[users] error delete:", err);
    res.status(500).json({ message: "Error hapus user", error: String(err) });
  }
};
