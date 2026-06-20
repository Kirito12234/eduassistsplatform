const Assignment = require("../models/Assignment");
const Submission = require("../models/Submission");
const Course = require("../models/Course");
const { notifyUser } = require("../utils/notificationHelpers");

const isAssignmentTeacher = (assignment, user) => {
  const teacherId = assignment.teacher._id || assignment.teacher;
  return teacherId.toString() === user._id.toString();
};

const createAssignment = async (req, res, next) => {
  try {
    const { course, title, description, dueDate, totalMarks } = req.body;

    if (!title || !description) {
      return res.status(400).json({ message: "Title and description are required" });
    }

    const assignment = await Assignment.create({
      teacher: req.user._id,
      course,
      title,
      description,
      dueDate,
      totalMarks,
    });

    if (course) {
      const courseRecord = await Course.findById(course);
      if (courseRecord?.enrolledStudents?.length) {
        await Promise.all(
          courseRecord.enrolledStudents.map((studentId) =>
            notifyUser(
              studentId,
              "New assignment",
              `${title} was assigned in ${courseRecord.title}.`,
              "assignment"
            )
          )
        );
      }
    }

    res.status(201).json({ assignment });
  } catch (error) {
    next(error);
  }
};

const getAssignments = async (req, res, next) => {
  try {
    let query = {};
    if (req.user.role === "teacher") query = { teacher: req.user._id };
    if (req.user.role === "student") {
      const enrolledCourses = await Course.find({ enrolledStudents: req.user._id }).select("_id");
      query = { course: { $in: enrolledCourses.map((course) => course._id) } };
    }
    const assignments = await Assignment.find(query)
      .populate("teacher", "name email role avatarUrl")
      .populate("course", "title category imageUrl enrolledStudents")
      .sort({ createdAt: -1 });

    res.json({ assignments });
  } catch (error) {
    next(error);
  }
};

const getAssignmentSubmissions = async (req, res, next) => {
  try {
    const assignment = await Assignment.findById(req.params.id);

    if (!assignment) {
      return res.status(404).json({ message: "Assignment not found" });
    }

    if (!isAssignmentTeacher(assignment, req.user)) {
      return res.status(403).json({ message: "Only the assignment teacher can view submissions" });
    }

    const submissions = await Submission.find({ assignment: assignment._id })
      .populate("student", "name email role avatarUrl")
      .populate("assignment", "title totalMarks")
      .sort({ submittedAt: -1 });

    res.json({ submissions });
  } catch (error) {
    next(error);
  }
};

const submitAssignment = async (req, res, next) => {
  try {
    const assignment = await Assignment.findById(req.params.id);

    if (!assignment) {
      return res.status(404).json({ message: "Assignment not found" });
    }

    const { content, fileUrl } = req.body;

    if (!content && !fileUrl) {
      return res.status(400).json({ message: "Content or fileUrl is required" });
    }

    const submission = await Submission.create({
      assignment: assignment._id,
      student: req.user._id,
      content,
      fileUrl,
    });

    await Promise.all([
      notifyUser(
        req.user._id,
        "Assignment submitted",
        `Your submission for ${assignment.title} was saved.`,
        "assignment"
      ),
      notifyUser(
        assignment.teacher,
        "New assignment submission",
        `${req.user.name} submitted ${assignment.title}.`,
        "assignment"
      ),
    ]);

    res.status(201).json({ submission });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: "Assignment already submitted" });
    }

    next(error);
  }
};

const giveFeedback = async (req, res, next) => {
  try {
    const submission = await Submission.findById(req.params.submissionId).populate("assignment");

    if (!submission) {
      return res.status(404).json({ message: "Submission not found" });
    }

    if (!isAssignmentTeacher(submission.assignment, req.user)) {
      return res.status(403).json({ message: "Only the assignment teacher can give feedback" });
    }

    submission.feedback = req.body.feedback;
    submission.grade = req.body.grade;
    submission.status = "reviewed";
    submission.reviewedAt = new Date();
    await submission.save();

    await notifyUser(
      submission.student,
      "Assignment feedback ready",
      `Your teacher reviewed ${submission.assignment.title}.`,
      "assignment"
    );

    res.json({ submission });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAssignments,
  getAssignmentSubmissions,
  createAssignment,
  submitAssignment,
  giveFeedback,
};
