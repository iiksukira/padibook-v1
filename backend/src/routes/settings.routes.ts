const { Router } = require("express");
const {
  updateProfile,
  savePreferences,
} = require("../controllers/settings.controller");
const { authenticate } = require("../middleware/auth.middleware");

const router = Router();

router.put("/profile", authenticate, updateProfile);
router.post("/preferences", authenticate, savePreferences);

module.exports = router;
