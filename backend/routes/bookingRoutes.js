const express = require("express");
const {
  createBooking,
  getStudentBookings,
  getTeacherBookings,
  acceptBooking,
  rejectBooking,
  completeBooking,
  cancelBooking,
} = require("../controllers/bookingController");
const protect = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

const router = express.Router();

router.post("/", protect, authorizeRoles("student"), createBooking);
router.get("/student", protect, authorizeRoles("student"), getStudentBookings);
router.get("/teacher", protect, authorizeRoles("teacher"), getTeacherBookings);
router.patch("/:id/accept", protect, authorizeRoles("teacher"), acceptBooking);
router.patch("/:id/reject", protect, authorizeRoles("teacher"), rejectBooking);
router.patch("/:id/complete", protect, authorizeRoles("teacher"), completeBooking);
router.patch("/:id/cancel", protect, cancelBooking);

module.exports = router;
