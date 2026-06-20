const express = require("express");
const {
  createStudentProfile,
  getStudentProfiles,
  getMyStudentProfile,
  getStudentProfile,
  updateStudentProfile,
  deleteStudentProfile,
} = require("../controllers/studentProfileController");
const protect = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

const router = express.Router();

router
  .route("/")
  .post(protect, authorizeRoles("student", "admin"), createStudentProfile)
  .get(protect, getStudentProfiles);

router.get("/me", protect, authorizeRoles("student"), getMyStudentProfile);

router
  .route("/:id")
  .get(protect, getStudentProfile)
  .put(protect, updateStudentProfile)
  .delete(protect, deleteStudentProfile);

module.exports = router;
