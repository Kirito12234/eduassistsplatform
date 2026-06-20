const mongoose = require("mongoose");

const aiArtifactSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    type: {
      type: String,
      enum: ["course", "quiz", "summary", "flashcards", "study-plan", "teacher-tool", "image"],
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    input: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
    output: {
      type: mongoose.Schema.Types.Mixed,
      required: true,
    },
    provider: {
      type: String,
      trim: true,
    },
    attempts: {
      type: [{
        answers: { type: [mongoose.Schema.Types.Mixed], default: [] },
        score: { type: Number, default: 0 },
        totalMarks: { type: Number, default: 0 },
        attemptedAt: { type: Date, default: Date.now },
      }],
      default: [],
    },
  },
  { timestamps: true }
);

aiArtifactSchema.index({ user: 1, type: 1, createdAt: -1 });

module.exports = mongoose.model("AiArtifact", aiArtifactSchema);
