const express = require("express");
const cors = require("cors");
const authRoutes = require("./routes/auth.routes");
const transactionRoutes = require("./routes/transaction.routes");
const reportRoutes = require("./routes/report.routes");
const settingsRoutes = require("./routes/settings.routes");
const userRoutes = require("./routes/user.routes");

const app = express();
app.use(cors());
app.use(express.json());

app.use("/auth", authRoutes);
app.use("/transactions", transactionRoutes);
app.use("/reports", reportRoutes);
app.use("/settings", settingsRoutes);
app.use("/users", userRoutes);

app.listen(3000, () => {
  console.log("🚀 Server jalan di http://localhost:3000");
});
