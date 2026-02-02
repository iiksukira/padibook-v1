const { Router } = require("express");
const { report, exportReport } = require("../controllers/report.controller");
const { authenticate, authorize } = require("../middleware/auth.middleware");

const router = Router();

router.get(
  "/:period/:format",
  authenticate,
  authorize(["SuperAdmin"]),
  exportReport
);

router.get(
  "/:period",
  authenticate,
  authorize(["SuperAdmin", "Admin", "Viewer"]),
  report
);

module.exports = router;
