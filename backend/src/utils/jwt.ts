const jwt = require("jsonwebtoken");
const JWT_SECRET = process.env.JWT_SECRET || "rahasia_padi";

function generateToken(payload: object) {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: "1d" });
}

function verifyToken(token: string) {
  return jwt.verify(token, JWT_SECRET);
}

module.exports = { generateToken, verifyToken };
