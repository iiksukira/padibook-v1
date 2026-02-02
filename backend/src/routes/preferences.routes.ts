const express = require("express");
const {
  getPreferences,
  savePreferences,
} = require("../controllers/preferences.controller");
const { authenticate } = require("../middleware/auth.middleware");

const router = express.Router();

router.get("/preferences", authenticate, getPreferences);
router.post("/preferences", authenticate, savePreferences);

module.exports = router;
