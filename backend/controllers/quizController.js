const Quiz = require("../models/Quiz");
const QuizResult = require("../models/QuizResult");
const Course = require("../models/Course");
const { notifyUser } = require("../utils/notificationHelpers");

const getQuizzes = async (req, res, next) => {
  try {
    let query = {};
    if (req.user.role === "teacher") query = { teacher: req.user._id };
    if (req.user.role === "student") {
      const enrolledCourses = await Course.find({ enrolledStudents: req.user._id }).select("_id");
      query = { course: { $in: enrolledCourses.map((course) => course._id) } };
    }
    const quizzes = await Quiz.find(query)
      .populate("teacher", "name email role avatarUrl")
      .populate("course", "title category imageUrl enrolledStudents")
      .sort({ createdAt: -1 });

    res.json({ quizzes });
  } catch (error) {
    next(error);
  }
};

const getMyQuizResults = async (req, res, next) => {
  try {
    const results = await QuizResult.find({ student: req.user._id })
      .populate("quiz", "title totalMarks course")
      .sort({ attemptedAt: -1 });
    res.json({ results });
  } catch (error) {
    next(error);
  }
};

const createQuiz = async (req, res, next) => {
  try {
    const { course, title, description, questions } = req.body;

    if (!title || !Array.isArray(questions) || questions.length === 0) {
      return res.status(400).json({ message: "Title and at least one question are required" });
    }

    const quiz = await Quiz.create({
      teacher: req.user._id,
      course,
      title,
      description,
      questions,
    });

    if (course) {
      const courseRecord = await Course.findById(course);
      if (courseRecord?.enrolledStudents?.length) {
        await Promise.all(
          courseRecord.enrolledStudents.map((studentId) =>
            notifyUser(
              studentId,
              "New quiz available",
              `${title} is ready in ${courseRecord.title}.`,
              "course"
            )
          )
        );
      }
    }

    res.status(201).json({ quiz });
  } catch (error) {
    next(error);
  }
};

const attemptQuiz = async (req, res, next) => {
  try {
    const quiz = await Quiz.findById(req.params.id);

    if (!quiz) {
      return res.status(404).json({ message: "Quiz not found" });
    }

    const submittedAnswers = Array.isArray(req.body.answers) ? req.body.answers : [];
    const evaluatedAnswers = submittedAnswers.map((submittedAnswer) => {
      const question = quiz.questions[submittedAnswer.questionIndex];
      const isCorrect = question && question.correctAnswer === submittedAnswer.answer;

      return {
        questionIndex: submittedAnswer.questionIndex,
        answer: submittedAnswer.answer,
        isCorrect,
        marksAwarded: isCorrect ? question.marks : 0,
      };
    });

    const score = evaluatedAnswers.reduce((sum, answer) => sum + answer.marksAwarded, 0);

    const result = await QuizResult.create({
      quiz: quiz._id,
      student: req.user._id,
      answers: evaluatedAnswers,
      score,
      totalMarks: quiz.totalMarks,
    });

    await Promise.all([
      notifyUser(
        req.user._id,
        "Quiz attempt saved",
        `Your score for ${quiz.title} was ${score}/${quiz.totalMarks}.`,
        "course"
      ),
      notifyUser(
        quiz.teacher,
        "Student attempted quiz",
        `${req.user.name} attempted ${quiz.title}.`,
        "course"
      ),
    ]);

    res.status(201).json({
      message: "Quiz attempted and result saved",
      result,
    });
  } catch (error) {
    next(error);
  }
};

const saveQuizResult = async (req, res, next) => {
  try {
    const { quiz, answers, score, totalMarks } = req.body;

    if (!quiz) {
      return res.status(400).json({ message: "Quiz is required" });
    }

    const result = await QuizResult.create({
      quiz,
      student: req.user._id,
      answers,
      score,
      totalMarks,
    });

    res.status(201).json({ result });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getQuizzes,
  createQuiz,
  attemptQuiz,
  saveQuizResult,
  getMyQuizResults,
};
