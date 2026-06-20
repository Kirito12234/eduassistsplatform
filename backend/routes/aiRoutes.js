const express = require("express");
const {
  chat,
  chatHistory,
  clearChatHistory,
  getArtifacts,
  deleteArtifact,
  addCourseLesson,
  saveArtifactAttempt,
  courseGenerator,
  quizGenerator,
  summaryGenerator,
  flashcardGenerator,
  studyPlanner,
  teacherTools,
  imageGenerator,
} = require("../controllers/aiController");
const protect = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/chat", protect, chat);
router.get("/chat/history", protect, chatHistory);
router.delete("/chat/history", protect, clearChatHistory);
router.get("/artifacts", protect, getArtifacts);
router.delete("/artifacts/:id", protect, deleteArtifact);
router.post("/artifacts/:id/lessons", protect, addCourseLesson);
router.post("/artifacts/:id/attempts", protect, saveArtifactAttempt);
router.post("/course-generator", protect, courseGenerator);
router.post("/quiz-generator", protect, quizGenerator);
router.post("/summary-generator", protect, summaryGenerator);
router.post("/flashcard-generator", protect, flashcardGenerator);
router.post("/study-planner", protect, studyPlanner);
router.post("/teacher-tools", protect, teacherTools);
router.post("/image-generator", protect, imageGenerator);

module.exports = router;
