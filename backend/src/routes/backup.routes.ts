const express = require("express");
const {
  backupDatabase,
  restoreDatabase,
  listBackups,
  downloadBackup,
  deleteBackup,
} = require("../controllers/backup.controller");
const { authenticate, authorize } = require("../middleware/auth.middleware");

const router = express.Router();

router.post("/backup", authenticate, authorize(["SuperAdmin"]), backupDatabase);
router.post(
  "/restore",
  authenticate,
  authorize(["SuperAdmin"]),
  restoreDatabase
);
router.get(
  "/backup/list",
  authenticate,
  authorize(["SuperAdmin"]),
  listBackups
);
router.get(
  "/backup/download/:filename",
  authenticate,
  authorize(["SuperAdmin"]),
  downloadBackup
);
router.delete(
  "/backup/:filename",
  authenticate,
  authorize(["SuperAdmin"]),
  deleteBackup
);

module.exports = router;
