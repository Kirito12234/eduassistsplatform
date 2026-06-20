const mongoose = require("mongoose");

const studentProfileSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
    educationLevel: {
      type: String,
      required: true,
      trim: true,
    },
    subjectsInterested: {
      type: [String],
      default: [],
    },
    learningGoals: {
      type: String,
      trim: true,
    },
    location: {
      type: String,
      trim: true,
    },
    guardianName: {
      type: String,
      trim: true,
    },
    guardianPhone: {
      type: String,
      trim: true,
    },
    preferredStudyTime: {
      type: String,
      trim: true,
    },
    aiCoursePreferences: {
      topic: { type: String, trim: true },
      grade: { type: String, trim: true },
      goal: { type: String, trim: true },
      hoursPerWeek: { type: String, trim: true },
      preferredFormat: { type: String, trim: true },
      updatedAt: { type: Date },
    },
    photoUrl: {
      type: String,
      trim: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("StudentProfile", studentProfileSchema);
