const express = require("express");
const {
  createNotification,
  getMyNotifications,
  markNotificationRead,
  deleteNotification,
} = require("../controllers/notificationController");
const protect = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

const router = express.Router();

router.post("/", protect, authorizeRoles("admin", "teacher"), createNotification);
router.get("/", protect, getMyNotifications);
router.patch("/:id/read", protect, markNotificationRead);
router.delete("/:id", protect, deleteNotification);

module.exports = router;
