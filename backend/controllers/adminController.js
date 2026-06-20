const Booking = require("../models/Booking");
const Course = require("../models/Course");
const Lesson = require("../models/Lesson");
const Payment = require("../models/Payment");
const Review = require("../models/Review");
const StudentProfile = require("../models/StudentProfile");
const TeacherProfile = require("../models/TeacherProfile");
const User = require("../models/User");

const getUsersByRole = async (role, res, next) => {
  try {
    const users = await User.find({ role }).select("-password").sort({ createdAt: -1 });
    res.json({ users });
  } catch (error) {
    next(error);
  }
};

const getStudents = (req, res, next) => getUsersByRole("student", res, next);
const getTeachers = (req, res, next) => getUsersByRole("teacher", res, next);

const updateUser = async (req, res, next) => {
  try {
    const allowedFields = ["name", "email", "role"];
    const updates = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    const user = await User.findByIdAndUpdate(req.params.id, updates, {
      returnDocument: "after",
      runValidators: true,
    }).select("-password");

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json({ user });
  } catch (error) {
    next(error);
  }
};

const deleteUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    await StudentProfile.deleteOne({ user: user._id });
    await TeacherProfile.deleteOne({ user: user._id });
    await user.deleteOne();

    res.json({ message: "User deleted" });
  } catch (error) {
    next(error);
  }
};

const verifyTeacher = async (req, res, next) => {
  try {
    const verificationStatus = req.body.verificationStatus || "verified";

    const profile = await TeacherProfile.findOneAndUpdate(
      { user: req.params.id },
      { verificationStatus },
      { returnDocument: "after", runValidators: true }
    ).populate("user", "name email role");

    if (!profile) {
      return res.status(404).json({ message: "Teacher profile not found" });
    }

    res.json({ profile });
  } catch (error) {
    next(error);
  }
};

const getCourses = async (req, res, next) => {
  try {
    const courses = await Course.find().populate("teacher", "name email role").sort({ createdAt: -1 });
    res.json({ courses });
  } catch (error) {
    next(error);
  }
};

const updateCourse = async (req, res, next) => {
  try {
    const course = await Course.findByIdAndUpdate(req.params.id, req.body, {
      returnDocument: "after",
      runValidators: true,
    });

    if (!course) {
      return res.status(404).json({ message: "Course not found" });
    }

    res.json({ course });
  } catch (error) {
    next(error);
  }
};

const deleteCourse = async (req, res, next) => {
  try {
    const course = await Course.findByIdAndDelete(req.params.id);

    if (!course) {
      return res.status(404).json({ message: "Course not found" });
    }

    await Lesson.deleteMany({ course: course._id });
    await Review.deleteMany({ course: course._id });

    res.json({ message: "Course deleted" });
  } catch (error) {
    next(error);
  }
};

const getBookings = async (req, res, next) => {
  try {
    const bookings = await Booking.find()
      .populate("student", "name email role")
      .populate("teacher", "name email role")
      .sort({ createdAt: -1 });

    res.json({ bookings });
  } catch (error) {
    next(error);
  }
};

const updateBooking = async (req, res, next) => {
  try {
    const booking = await Booking.findByIdAndUpdate(req.params.id, req.body, {
      returnDocument: "after",
      runValidators: true,
    });

    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    res.json({ booking });
  } catch (error) {
    next(error);
  }
};

const getPayments = async (req, res, next) => {
  try {
    const payments = await Payment.find()
      .populate("user", "name email role")
      .populate("course", "title price")
      .populate("booking", "subject mode date time price status")
      .sort({ createdAt: -1 });

    res.json({ payments });
  } catch (error) {
    next(error);
  }
};

const updatePayment = async (req, res, next) => {
  try {
    const payment = await Payment.findByIdAndUpdate(req.params.id, req.body, {
      returnDocument: "after",
      runValidators: true,
    });

    if (!payment) {
      return res.status(404).json({ message: "Payment not found" });
    }

    res.json({ payment });
  } catch (error) {
    next(error);
  }
};

const getReviews = async (req, res, next) => {
  try {
    const reviews = await Review.find()
      .populate("course", "title")
      .populate("student", "name email role")
      .sort({ createdAt: -1 });

    res.json({ reviews });
  } catch (error) {
    next(error);
  }
};

const deleteReview = async (req, res, next) => {
  try {
    const review = await Review.findByIdAndDelete(req.params.id);

    if (!review) {
      return res.status(404).json({ message: "Review not found" });
    }

    res.json({ message: "Review deleted" });
  } catch (error) {
    next(error);
  }
};

const getAnalytics = async (req, res, next) => {
  try {
    const [
      students,
      teachers,
      courses,
      bookings,
      payments,
      reviews,
      verifiedTeachers,
      completedBookings,
      confirmedPayments,
    ] = await Promise.all([
      User.countDocuments({ role: "student" }),
      User.countDocuments({ role: "teacher" }),
      Course.countDocuments(),
      Booking.countDocuments(),
      Payment.countDocuments(),
      Review.countDocuments(),
      TeacherProfile.countDocuments({ verificationStatus: "verified" }),
      Booking.countDocuments({ status: "completed" }),
      Payment.find({ status: "confirmed" }),
    ]);

    const revenue = confirmedPayments.reduce((sum, payment) => sum + payment.amount, 0);

    res.json({
      analytics: {
        students,
        teachers,
        verifiedTeachers,
        courses,
        bookings,
        completedBookings,
        payments,
        reviews,
        revenue,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getStudents,
  getTeachers,
  updateUser,
  deleteUser,
  verifyTeacher,
  getCourses,
  updateCourse,
  deleteCourse,
  getBookings,
  updateBooking,
  getPayments,
  updatePayment,
  getReviews,
  deleteReview,
  getAnalytics,
};
