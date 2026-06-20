const express = require("express");
const {
  getStudents,
  getTeachers,
  updateUser,
  deleteUser,
  verifyTeacher,
  getCourses,
  updateCourse,
  deleteCourse,
  getBookings,
  updateBooking,
  getPayments,
  updatePayment,
  getReviews,
  deleteReview,
  getAnalytics,
} = require("../controllers/adminController");
const protect = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

const router = express.Router();

router.use(protect, authorizeRoles("admin"));

router.get("/analytics", getAnalytics);

router.get("/students", getStudents);
router.patch("/students/:id", updateUser);
router.delete("/students/:id", deleteUser);

router.get("/teachers", getTeachers);
router.patch("/teachers/:id", updateUser);
router.delete("/teachers/:id", deleteUser);
router.patch("/teachers/:id/verify", verifyTeacher);

router.get("/courses", getCourses);
router.patch("/courses/:id", updateCourse);
router.delete("/courses/:id", deleteCourse);

router.get("/bookings", getBookings);
router.patch("/bookings/:id", updateBooking);

router.get("/payments", getPayments);
router.patch("/payments/:id", updatePayment);

router.get("/reviews", getReviews);
router.delete("/reviews/:id", deleteReview);

module.exports = router;
