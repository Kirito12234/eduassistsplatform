const mongoose = require("mongoose");

const documentSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  title: {
    type: String,
    required: true,
    trim: true,
  },
  fileUrl: {
    type: String,
    required: true,
  },
  fileType: {
    type: String,
    required: true,
  },
  fileSize: {
    type: Number,
    required: true,
  },
  category: {
    type: String,
    enum: ["class-notes", "practice-worksheet", "essay-draft"],
    default: "class-notes",
  },
  extractedText: {
    type: String,
    default: "",
    select: false,
  },
  contentLength: {
    type: Number,
    default: 0,
  },
  processingStatus: {
    type: String,
    enum: ["ready", "limited", "summarized"],
    default: "ready",
  },
  latestSummary: {
    type: String,
    default: "",
  },
  summaryArtifact: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "AiArtifact",
  },
  uploadedAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model("Document", documentSchema);
