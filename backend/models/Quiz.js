const mongoose = require("mongoose");

const questionSchema = new mongoose.Schema(
  {
    question: {
      type: String,
      required: true,
      trim: true,
    },
    options: {
      type: [String],
      default: [],
    },
    correctAnswer: {
      type: String,
      required: true,
      trim: true,
    },
    marks: {
      type: Number,
      default: 1,
      min: 0,
    },
  },
  { _id: false }
);

const quizSchema = new mongoose.Schema(
  {
    teacher: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    course: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Course",
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      trim: true,
    },
    questions: {
      type: [questionSchema],
      default: [],
    },
    totalMarks: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  { timestamps: true }
);

quizSchema.pre("save", function calculateTotalMarks() {
  this.totalMarks = this.questions.reduce((sum, question) => sum + (question.marks || 0), 0);
});

module.exports = mongoose.model("Quiz", quizSchema);
