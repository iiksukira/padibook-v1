require("dotenv").config();
const express = require("express");
const cors = require("cors");
const authRoutes = require("./routes/auth.routes");
const transactionRoutes = require("./routes/transaction.routes");
const reportRoutes = require("./routes/report.routes");
const settingsRoutes = require("./routes/settings.routes");
const userRoutes = require("./routes/user.routes");
const backupRoutes = require("./routes/backup.routes");
const profileRoutes = require("./routes/profile.routes");
const preferencesRoutes = require("./routes/preferences.routes");

const app = express();
app.use(cors());
app.use(express.json());

app.use("/", profileRoutes);
app.use("/", preferencesRoutes);
app.use("/auth", authRoutes);
app.use("/transactions", transactionRoutes);
app.use("/reports", reportRoutes);
app.use("/settings", settingsRoutes);
app.use("/users", userRoutes);
app.use("/superadmin", backupRoutes);

app.listen(3000, () => {
  console.log("🚀 Server jalan di http://localhost:3000");
});
