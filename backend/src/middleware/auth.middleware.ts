/// <reference path="../types/express.d.ts" />

const jwt = require("jsonwebtoken");
import type { Request, Response, NextFunction } from "express";
const JWT_SECRET = process.env.JWT_SECRET || "rahasia_padi";

/**
 * Middleware autentikasi: cek JWT dan inject req.user
 */
function authenticate(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  if (!authHeader) return res.status(401).json({ message: "Token tidak ada" });

  const token = authHeader.split(" ")[1];
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(401).json({ message: "Token tidak valid" });
  }
}

/**
 * Middleware otorisasi: cek role user
 */
function authorize(roles: string[]): {
  (req: Request, res: Response, next: NextFunction): void;
} {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) return res.status(401).json({ message: "Unauthorized" });
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ message: "Forbidden: role tidak sesuai" });
    }
    next();
  };
}

module.exports = { authenticate, authorize };
