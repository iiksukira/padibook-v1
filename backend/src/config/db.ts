const mysql = require("mysql2/promise");
const dotenv = require("dotenv");
dotenv.config();

exports.db = mysql.createPool({
  host: process.env.DB_HOST || "localhost",
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASS || "",
  database: process.env.DB_NAME || "PadiBook",
});
