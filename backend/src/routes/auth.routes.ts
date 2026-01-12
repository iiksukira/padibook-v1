const { Router } = require("express");
const { register, login } = require("../controllers/auth.controller");
const { authenticate, authorize } = require("../middleware/auth.middleware");

const router = Router();

router.post("/register", authenticate, authorize(["superadmin"]), register);
router.post("/login", login);

module.exports = router;
