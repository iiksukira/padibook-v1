import type { Request, Response } from "express";
const db = require("../config/db").db;
const bcrypt = require("bcrypt");

exports.getProfile = async (req: Request, res: Response) => {
  try {
    const userId = req.user!.id;
    const [rows] = await db.query(
      "SELECT id, username, role FROM users WHERE id = ?",
      [userId]
    );
    if (!rows.length)
      return res.status(404).json({ message: "User tidak ditemukan" });
    res.json(rows[0]);
  } catch (err) {
    console.error("[profile] error get:", err);
    res.status(500).json({ message: "Error ambil profil", error: String(err) });
  }
};

exports.updateProfile = async (req: Request, res: Response) => {
  const userId = req.user!.id;
  const { username, password } = req.body;
  try {
    if (password) {
      const hashedPassword = await bcrypt.hash(password, 10);
      await db.query(
        "UPDATE users SET username = ?, password = ? WHERE id = ?",
        [username, hashedPassword, userId]
      );
    } else {
      await db.query("UPDATE users SET username = ? WHERE id = ?", [
        username,
        userId,
      ]);
    }
    res.json({ message: "Profil berhasil diperbarui" });
  } catch (err) {
    console.error("[profile] error update:", err);
    res
      .status(500)
      .json({ message: "Error update profil", error: String(err) });
  }
};
