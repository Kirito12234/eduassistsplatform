const Booking = require("../models/Booking");
const Course = require("../models/Course");
const Notification = require("../models/Notification");
const Payment = require("../models/Payment");
const StudentProfile = require("../models/StudentProfile");
const TeacherProfile = require("../models/TeacherProfile");
const User = require("../models/User");

const dayLabels = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const getDateRange = () => {
  const now = new Date();
  const start = new Date(now);
  start.setHours(0, 0, 0, 0);
  start.setDate(start.getDate() - start.getDay());

  const end = new Date(start);
  end.setDate(start.getDate() + 7);

  return { start, end };
};

const buildEngagementTrend = (bookings) => {
  const base = dayLabels.map((day) => ({ day, sessions: 0, studyHours: 0 }));

  bookings.forEach((booking) => {
    const index = new Date(booking.date).getDay();
    base[index].sessions += 1;
    base[index].studyHours += 1;
  });

  return [...base.slice(1), base[0]];
};

const getDashboard = async (req, res, next) => {
  try {
    const { start, end } = getDateRange();

    const [
      students,
      teachers,
      courses,
      bookings,
      weeklyBookings,
      notifications,
      confirmedPayments,
      teacherProfiles,
      studentProfiles,
    ] = await Promise.all([
      User.countDocuments({ role: "student" }),
      User.countDocuments({ role: "teacher" }),
      Course.find().populate("teacher", "name email role").sort({ createdAt: -1 }).limit(8),
      Booking.find()
        .populate("student", "name email role")
        .populate("teacher", "name email role")
        .sort({ date: 1, time: 1 })
        .limit(8),
      Booking.find({ date: { $gte: start, $lt: end } }),
      Notification.countDocuments(),
      Payment.find({ status: "confirmed" }),
      TeacherProfile.find().populate("user", "name email role").sort({ createdAt: -1 }).limit(6),
      StudentProfile.find().populate("user", "name email role").sort({ createdAt: -1 }).limit(8),
    ]);

    const revenue = confirmedPayments.reduce((sum, payment) => sum + payment.amount, 0);
    const completedBookings = await Booking.countDocuments({ status: "completed" });
    const completionRate = bookings.length
      ? Math.round((completedBookings / bookings.length) * 100)
      : 0;

    const tutors = teacherProfiles.map((profile) => ({
      userId: profile.user?._id?.toString(),
      avatarUrl: profile.photoUrl || profile.user?.avatarUrl,
      name: profile.user?.name || "Teacher",
      specialty: profile.subjects?.length ? profile.subjects.join(", ") : profile.qualification,
      rating: profile.verificationStatus === "verified" ? "Verified" : "Pending",
      availability: profile.availability?.length
        ? `${profile.availability.length} open slots`
        : profile.teachingMode,
      students: courses.filter(
        (course) => course.teacher?._id?.toString() === profile.user?._id?.toString()
      ).length,
      focus: profile.bio || `${profile.experience} years experience. Teaches ${profile.levels?.join(", ") || "all levels"} in ${profile.location || "flexible locations"}.`,
    }));

    const studentMilestones = studentProfiles.map((profile, index) => ({
      userId: profile.user?._id?.toString(),
      avatarUrl: profile.photoUrl || profile.user?.avatarUrl,
      name: profile.user?.name || "Student",
      grade: profile.educationLevel,
      subject: profile.subjectsInterested?.[0] || "General learning",
      progress: Math.min(95, 60 + index * 7),
      note: profile.learningGoals || "Learning goals are ready for teacher follow-up.",
    }));

    const upcomingSessions = bookings.map((booking) => ({
      id: booking._id.toString(),
      student: booking.student?.name || "Student",
      subject: booking.subject,
      time: booking.time,
      mode: booking.mode === "home" ? "In person" : "Online",
      status: booking.status,
      tutor: booking.teacher?.name || "Teacher",
      goal: booking.location || "Session details pending",
      duration: "60 min",
    }));

    res.json({
      overview: [
        {
          id: "students",
          label: "Active students",
          value: String(students),
          change: `${studentProfiles.length} student profiles connected`,
        },
        {
          id: "sessions",
          label: "Sessions this week",
          value: String(weeklyBookings.length),
          change: `${bookings.length} bookings loaded from MongoDB`,
        },
        {
          id: "guardians",
          label: "Notifications sent",
          value: String(notifications),
          change: "Notification collection connected",
        },
        {
          id: "outcomes",
          label: "Revenue tracked",
          value: `Rs. ${revenue}`,
          change: `${completionRate}% completed booking rate`,
        },
      ],
      engagementTrend: buildEngagementTrend(weeklyBookings),
      upcomingSessions,
      tutors,
      studentMilestones,
      totals: {
        students,
        teachers,
        courses: courses.length,
        bookings: bookings.length,
        revenue,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getDashboard };
