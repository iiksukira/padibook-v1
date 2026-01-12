import type { Request, Response } from "express";
const db = require("../config/db").db;
const bcrypt = require("bcrypt");

exports.updateProfile = async (req: Request, res: Response) => {
  const userId = req.user?.id;
  const { username, password } = req.body;

  try {
    if (username) {
      await db.query("UPDATE users SET username = ? WHERE id = ?", [
        username,
        userId,
      ]);
    }

    if (password) {
      const hashedPassword = await bcrypt.hash(password, 10);
      await db.query("UPDATE users SET password = ? WHERE id = ?", [
        hashedPassword,
        userId,
      ]);
    }

    res.json({ message: "Profil berhasil diperbarui" });
  } catch (err) {
    console.error("[settings] error updateProfile:", err);
    res
      .status(500)
      .json({ message: "Error update profil", error: String(err) });
  }
};

// Simpan preferensi (bahasa, tema)
exports.savePreferences = async (req: Request, res: Response) => {
  const userId = req.user ? req.user.id : null;
  const { language, theme } = req.body;

  try {
    const [rows] = await db.query(
      "SELECT id FROM user_preferences WHERE user_id = ?",
      [userId]
    );

    if (rows.length > 0) {
      await db.query(
        "UPDATE user_preferences SET language = ?, theme = ? WHERE user_id = ?",
        [language, theme, userId]
      );
    } else {
      await db.query(
        "INSERT INTO user_preferences (user_id, language, theme) VALUES (?, ?, ?)",
        [userId, language, theme]
      );
    }

    res.json({ message: "Preferensi berhasil disimpan" });
  } catch (err) {
    console.error("[settings] error savePreferences:", err);
    res
      .status(500)
      .json({ message: "Error simpan preferensi", error: String(err) });
  }
};
