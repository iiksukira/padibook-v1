const { Router } = require("express");
const {
  getAllUsers,
  createUser,
  updateUser,
  toggleUserStatus,
  deleteUser,
} = require("../controllers/user.controller");
const { authenticate, authorize } = require("../middleware/auth.middleware");

const router = Router();

// Ambil semua user (hanya SuperAdmin)
router.get("/", authenticate, authorize(["SuperAdmin"]), getAllUsers);

// Tambah user baru
router.post("/", authenticate, authorize(["SuperAdmin"]), createUser);

// Update user
router.put("/:id", authenticate, authorize(["SuperAdmin"]), updateUser);

// Toggle status aktif/nonaktif
router.patch(
  "/:id/status",
  authenticate,
  authorize(["SuperAdmin"]),
  toggleUserStatus
);

// Hapus user
router.delete("/:id", authenticate, authorize(["SuperAdmin"]), deleteUser);

module.exports = router;
