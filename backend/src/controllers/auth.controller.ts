import type { Request, Response } from "express";
const bcrypt = require("bcrypt");
const db = require("../config/db").db;
const { generateToken } = require("../utils/jwt");

exports.register = async function (req: Request, res: Response) {
  const { username, password, role } = req.body;

  if (!username || !password || !role) {
    return res.status(400).json({ message: "Data tidak lengkap" });
  }

  try {
    console.log("[auth] register attempt:", { username, role });
    const hashedPassword = await bcrypt.hash(password, 10);
    const [result]: any = await db.query(
      "INSERT INTO users (username, password, role) VALUES (?, ?, ?)",
      [username, hashedPassword, role]
    );
    console.log("[auth] register insert result:", result);
    res.status(201).json({ message: "User berhasil dibuat" });
  } catch (err) {
    console.error("[auth] register error:", err);
    res.status(500).json({ message: "Error register", error: String(err) });
  }
};

exports.login = async function (req: Request, res: Response) {
  const { username, password } = req.body;
  console.log("[auth] login attempt for:", username);

  try {
    const [rows]: any = await db.query(
      "SELECT * FROM users WHERE username = ?",
      [username]
    );
    console.log(
      "[auth] query rows length:",
      rows && rows.length ? rows.length : 0
    );
    const user = rows[0];
    if (!user) {
      console.log("[auth] user not found for:", username);
      return res.status(404).json({ message: "User tidak ditemukan" });
    }

    const match = await bcrypt.compare(password, user.password);
    if (!match) {
      console.log("[auth] password mismatch for:", username);
      return res.status(401).json({ message: "Password salah" });
    }

    const token = generateToken({ id: user.id, role: user.role });
    console.log("[auth] login success for:", username, "role:", user.role);
    res.json({ token, role: user.role });
  } catch (err) {
    console.error("[auth] login error:", err);
    res.status(500).json({ message: "Error login", error: err });
  }
};
