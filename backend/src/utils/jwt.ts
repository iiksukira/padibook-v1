const jwt = require("jsonwebtoken");

const JWT_SECRET = process.env.JWT_SECRET || "rahasia_padi";

exports.generateToken = function (payload: object) {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: "1d" });
};

exports.verifyToken = function (token: string) {
  return jwt.verify(token, JWT_SECRET);
};
