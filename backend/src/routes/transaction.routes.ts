const { Router } = require("express");
const {
  createTransaction,
  report,
  getAllTransactions,
  updateTransaction,
  deleteTransaction,
} = require("../controllers/transaction.controller");
const { authenticate, authorize } = require("../middleware/auth.middleware");
const { exportReport } = require("../controllers/report.controller");

const router = Router();

// Ambil semua transaksi (Admin & SuperAdmin)
router.get(
  "/",
  authenticate,
  authorize(["Admin", "SuperAdmin", "Viewer"]),
  getAllTransactions
);

// Admin & SuperAdmin bisa input transaksi
router.post(
  "/",
  authenticate,
  authorize(["Admin", "SuperAdmin"]),
  createTransaction
);

router.put(
  "/:id",
  authenticate,
  authorize(["Admin", "SuperAdmin"]),
  updateTransaction
);

// Admin & SuperAdmin bisa hapus transaksi
router.delete(
  "/:id",
  authenticate,
  authorize(["Admin", "SuperAdmin"]),
  deleteTransaction
);

// Semua role bisa lihat laporan (PDF/Excel via format param)
router.get(
  "/report/:period/:format",
  authenticate,
  authorize(["Admin", "SuperAdmin", "Viewer"]),
  exportReport
);

router.get(
  "/report/:period",
  authenticate,
  authorize(["Admin", "SuperAdmin", "Viewer"]),
  report
);

module.exports = router;
