const { Router } = require("express");
const { exportReport } = require("../controllers/report.controller");
const { authenticate, authorize } = require("../middleware/auth.middleware");

const router = Router();

// Hanya SuperAdmin bisa export laporan
router.get(
  "/:period/:format",
  authenticate,
  authorize(["SuperAdmin"]),
  exportReport
);

module.exports = router;
