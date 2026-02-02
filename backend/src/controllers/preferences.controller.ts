import type { Request, Response } from "express";
const db = require("../config/db").db;

exports.getPreferences = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.id;
    const [rows] = await db.query(
      "SELECT language, theme, shipping_rate_per_km FROM user_preferences WHERE user_id = ?",
      [userId],
    );
    if (!rows.length)
      return res.json({
        language: "id",
        theme: "light",
        shipping_rate_per_km: null,
      }); // default
    res.json(rows[0]);
  } catch (err) {
    console.error("[preferences] error get:", err);
    res
      .status(500)
      .json({ message: "Error ambil preferensi", error: String(err) });
  }
};

exports.savePreferences = async (req: Request, res: Response) => {
  const userId = (req as any).user?.id;
  const { language, theme, shipping_rate_per_km } = req.body;

  try {
    await db.query(
      `REPLACE INTO user_preferences (user_id, language, theme, shipping_rate_per_km)
       VALUES (?, ?, ?, ?)`,
      [userId, language, theme, shipping_rate_per_km ?? null],
    );
    res.json({ message: "Preferensi berhasil disimpan" });
  } catch (err: any) {
    console.error("[preferences] error save:", err);
    res
      .status(500)
      .json({ message: "Error simpan preferensi", error: err.message });
  }
};
