const express = require("express");
const {
  getQuizzes,
  createQuiz,
  attemptQuiz,
  saveQuizResult,
  getMyQuizResults,
} = require("../controllers/quizController");
const protect = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

const router = express.Router();

router.get("/", protect, getQuizzes);
router.get("/results/me", protect, authorizeRoles("student"), getMyQuizResults);
router.post("/", protect, authorizeRoles("teacher"), createQuiz);
router.post("/:id/attempt", protect, authorizeRoles("student"), attemptQuiz);
router.post("/results", protect, authorizeRoles("student"), saveQuizResult);

module.exports = router;
