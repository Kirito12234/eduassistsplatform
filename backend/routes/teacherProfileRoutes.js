const express = require("express");
const {
  createTeacherProfile,
  getTeacherProfiles,
  getTeacherProfile,
  updateTeacherProfile,
  deleteTeacherProfile,
} = require("../controllers/teacherProfileController");
const protect = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

const router = express.Router();

router
  .route("/")
  .post(protect, authorizeRoles("teacher", "admin"), createTeacherProfile)
  .get(protect, getTeacherProfiles);

router
  .route("/:id")
  .get(protect, getTeacherProfile)
  .put(protect, updateTeacherProfile)
  .delete(protect, deleteTeacherProfile);

module.exports = router;
