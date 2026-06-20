const Course = require("../models/Course");
const Lesson = require("../models/Lesson");
const Review = require("../models/Review");
const Booking = require("../models/Booking");
const { notifyRole, notifyUser } = require("../utils/notificationHelpers");

const isCourseOwnerOrAdmin = (course, user) => {
  const teacherId = course.teacher._id || course.teacher;
  return teacherId.toString() === user._id.toString() || user.role === "admin";
};

const hasAcceptedOnlineBooking = async (course, user) => {
  const teacherId = course.teacher._id || course.teacher;
  return Booking.exists({
    student: user._id,
    teacher: teacherId,
    mode: "online",
    status: "accepted",
  });
};

const isEnrolled = (course, user) =>
  course.enrolledStudents.some((studentId) => studentId.toString() === user._id.toString());

const canStudyCourse = async (course, user) => {
  if (!user) return false;
  if (user.role === "admin" || isCourseOwnerOrAdmin(course, user)) return true;
  if (user.role !== "student") return false;
  return isEnrolled(course, user) || Boolean(await hasAcceptedOnlineBooking(course, user));
};

const createCourse = async (req, res, next) => {
  try {
    const { title, description, category, price, imageUrl, isPublished, lessons, creationType, level, format } = req.body;

    if (!title || !description) {
      return res.status(400).json({ message: "Title and description are required" });
    }

    const course = await Course.create({
      teacher: req.user._id,
      title,
      description,
      category,
      price,
      imageUrl,
      isPublished,
      creationType: creationType === "ai" ? "ai" : "teacher",
      level,
      format,
    });

    const generatedLessons = Array.isArray(lessons)
      ? lessons
          .slice(0, 30)
          .filter((lesson) => lesson?.title)
          .map((lesson, index) => ({
            course: course._id,
            title: String(lesson.title).trim(),
            content: String(lesson.content || "").trim(),
            videoUrl: String(lesson.videoUrl || "").trim(),
            attachments: Array.isArray(lesson.attachments)
              ? lesson.attachments.slice(0, 10).map((attachment) => ({
                  name: String(attachment.name || "").trim(),
                  url: String(attachment.url || "").trim(),
                  mimetype: String(attachment.mimetype || "").trim(),
                  size: Number(attachment.size) || 0,
                })).filter((attachment) => attachment.url)
              : [],
            order: Number(lesson.order) || index + 1,
          }))
      : [];

    await Lesson.insertMany(
      generatedLessons.length
        ? generatedLessons
        : [{
            course: course._id,
            title: `Introduction to ${course.title}`,
            content: course.description,
            order: 1,
          }]
    );

    await notifyRole(
      "student",
      "New course available",
      `${req.user.name} added ${course.title}. Open Find Courses to enroll.`,
      "course",
      {
        course: course._id,
        actionUrl: "/student-dashboard/find-courses",
      }
    );

    res.status(201).json({ course, lessonsCreated: generatedLessons.length || 1 });
  } catch (error) {
    next(error);
  }
};

const getCourses = async (req, res, next) => {
  try {
    const search = String(req.query.q || "").trim();
    const filter = {
      isPublished: true,
      ...(search ? {
          $or: ["title", "description", "category"].map((field) => ({
            [field]: { $regex: search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" },
          })),
        } : {}),
    };
    const courses = await Course.find(filter)
      .populate("teacher", "name email role")
      .populate("enrolledStudents", "name email role")
      .sort({ createdAt: -1 });

    const lessonCounts = await Lesson.aggregate([
      { $match: { course: { $in: courses.map((course) => course._id) } } },
      { $group: { _id: "$course", count: { $sum: 1 } } },
    ]);
    const countByCourse = new Map(lessonCounts.map((item) => [String(item._id), item.count]));

    res.json({
      courses: courses.map((course) => ({
        ...course.toJSON(),
        lessonCount: countByCourse.get(String(course._id)) || 0,
      })),
    });
  } catch (error) {
    next(error);
  }
};

const getCourseById = async (req, res, next) => {
  try {
    const course = await Course.findById(req.params.id)
      .populate("teacher", "name email role")
      .populate("enrolledStudents", "name email role");

    if (!course) {
      return res.status(404).json({ message: "Course not found" });
    }

    if (!await canStudyCourse(course, req.user)) {
      return res.status(403).json({
        message: "This online course opens after the teacher accepts your booking request.",
      });
    }

    const lessons = await Lesson.find({ course: course._id }).sort({ order: 1, createdAt: 1 });
    const reviews = await Review.find({ course: course._id })
      .populate("student", "name email role")
      .sort({ createdAt: -1 });

    res.json({ course, lessons, reviews });
  } catch (error) {
    next(error);
  }
};

const updateCourse = async (req, res, next) => {
  try {
    const course = await Course.findById(req.params.id);

    if (!course) {
      return res.status(404).json({ message: "Course not found" });
    }

    if (!isCourseOwnerOrAdmin(course, req.user)) {
      return res.status(403).json({ message: "You can only update your own course" });
    }

    const allowedFields = ["title", "description", "category", "price", "imageUrl", "isPublished", "level", "format"];

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        course[field] = req.body[field];
      }
    });

    await course.save();
    res.json({ course });
  } catch (error) {
    next(error);
  }
};

const deleteCourse = async (req, res, next) => {
  try {
    const course = await Course.findById(req.params.id);

    if (!course) {
      return res.status(404).json({ message: "Course not found" });
    }

    if (!isCourseOwnerOrAdmin(course, req.user)) {
      return res.status(403).json({ message: "You can only delete your own course" });
    }

    await Lesson.deleteMany({ course: course._id });
    await Review.deleteMany({ course: course._id });
    await course.deleteOne();

    res.json({ message: "Course deleted" });
  } catch (error) {
    next(error);
  }
};

const enrollCourse = async (req, res, next) => {
  try {
    const course = await Course.findById(req.params.id);

    if (!course) {
      return res.status(404).json({ message: "Course not found" });
    }

    const alreadyEnrolled = course.enrolledStudents.some(
      (studentId) => studentId.toString() === req.user._id.toString()
    );

    if (alreadyEnrolled) {
      return res.status(409).json({ message: "You are already enrolled in this course" });
    }

    if (!await hasAcceptedOnlineBooking(course, req.user)) {
      return res.status(403).json({
        message: "Teacher must accept your online booking before you can enroll in this course",
      });
    }

    course.enrolledStudents.push(req.user._id);
    await course.save();

    await Promise.all([
      notifyUser(
        req.user._id,
        "Course enrollment confirmed",
        `You enrolled in ${course.title}.`,
        "course"
      ),
      notifyUser(
        course.teacher,
        "New student enrolled",
        `${req.user.name} enrolled in ${course.title}.`,
        "course"
      ),
    ]);

    res.json({ message: "Enrolled successfully", course });
  } catch (error) {
    next(error);
  }
};

const addLesson = async (req, res, next) => {
  try {
    const course = await Course.findById(req.params.id);

    if (!course) {
      return res.status(404).json({ message: "Course not found" });
    }

    if (!isCourseOwnerOrAdmin(course, req.user)) {
      return res.status(403).json({ message: "You can only add lessons to your own course" });
    }

    const { title, content, videoUrl, attachments, order } = req.body;

    if (!title) {
      return res.status(400).json({ message: "Lesson title is required" });
    }

    const lesson = await Lesson.create({
      course: course._id,
      title,
      content,
      videoUrl,
      attachments: Array.isArray(attachments)
        ? attachments.slice(0, 10).map((attachment) => ({
            name: String(attachment.name || "").trim(),
            url: String(attachment.url || "").trim(),
            mimetype: String(attachment.mimetype || "").trim(),
            size: Number(attachment.size) || 0,
          })).filter((attachment) => attachment.url)
        : [],
      order,
    });

    if (course.enrolledStudents.length) {
      await Promise.all(
        course.enrolledStudents.map((studentId) =>
          notifyUser(
            studentId,
            "New lesson added",
            `${title} was added to ${course.title}.`,
            "course"
          )
        )
      );
    }

    res.status(201).json({ lesson });
  } catch (error) {
    next(error);
  }
};

const addReview = async (req, res, next) => {
  try {
    const course = await Course.findById(req.params.id);

    if (!course) {
      return res.status(404).json({ message: "Course not found" });
    }

    const isEnrolled = course.enrolledStudents.some(
      (studentId) => studentId.toString() === req.user._id.toString()
    );

    if (!isEnrolled) {
      return res.status(403).json({ message: "Enroll in this course before reviewing it" });
    }

    const { rating, comment } = req.body;

    if (!rating) {
      return res.status(400).json({ message: "Rating is required" });
    }

    const review = await Review.create({
      course: course._id,
      student: req.user._id,
      rating,
      comment,
    });

    await Promise.all([
      notifyUser(
        req.user._id,
        "Review submitted",
        `Your review for ${course.title} was saved.`,
        "review"
      ),
      notifyUser(
        course.teacher,
        "New course review",
        `${req.user.name} reviewed ${course.title}.`,
        "review"
      ),
    ]);

    res.status(201).json({ review });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: "You have already reviewed this course" });
    }

    next(error);
  }
};

const getMyReviews = async (req, res, next) => {
  try {
    const reviews = await Review.find({ student: req.user._id })
      .populate("course", "title category level")
      .populate("student", "name email role")
      .sort({ createdAt: -1 });

    res.json({ reviews });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createCourse,
  getCourses,
  getCourseById,
  updateCourse,
  deleteCourse,
  enrollCourse,
  addLesson,
  addReview,
  getMyReviews,
};
