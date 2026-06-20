const express = require("express");
const {
  getAssignments,
  getAssignmentSubmissions,
  createAssignment,
  submitAssignment,
  giveFeedback,
} = require("../controllers/assignmentController");
const protect = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

const router = express.Router();

router.get("/", protect, getAssignments);
router.post("/", protect, authorizeRoles("teacher"), createAssignment);
router.get("/:id/submissions", protect, authorizeRoles("teacher"), getAssignmentSubmissions);
router.post("/:id/submissions", protect, authorizeRoles("student"), submitAssignment);
router.patch("/submissions/:submissionId/feedback", protect, authorizeRoles("teacher"), giveFeedback);

module.exports = router;
