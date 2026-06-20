const express = require("express");
const {
  register,
  login,
  logout,
  getMe,
  updateMe,
  changePassword,
  uploadAvatar,
} = require("../controllers/authController");
const protect = require("../middleware/authMiddleware");
const upload = require("../middleware/uploadMiddleware");

const router = express.Router();

router.post("/register", register);
router.post("/login", login);
router.post("/logout", protect, logout);
router.get("/me", protect, getMe);
router.patch("/me", protect, updateMe);
router.patch("/change-password", protect, changePassword);
router.post("/me/avatar", protect, upload.single("avatar"), uploadAvatar);

module.exports = router;
