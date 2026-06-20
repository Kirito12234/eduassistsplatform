const express = require("express");
const {
  createCourse,
  getCourses,
  getCourseById,
  updateCourse,
  deleteCourse,
  enrollCourse,
  addLesson,
  addReview,
  getMyReviews,
} = require("../controllers/courseController");
const protect = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

const router = express.Router();

router
  .route("/")
  .post(protect, authorizeRoles("teacher"), createCourse)
  .get(getCourses);

router.get("/reviews/me", protect, authorizeRoles("student"), getMyReviews);

router
  .route("/:id")
  .get(protect, getCourseById)
  .put(protect, authorizeRoles("teacher"), updateCourse)
  .delete(protect, authorizeRoles("teacher"), deleteCourse);

router.post("/:id/enroll", protect, authorizeRoles("student"), enrollCourse);
router.post("/:id/lessons", protect, authorizeRoles("teacher"), addLesson);
router.post("/:id/reviews", protect, authorizeRoles("student"), addReview);

module.exports = router;
