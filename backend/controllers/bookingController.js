const Booking = require("../models/Booking");
const User = require("../models/User");
const { notifyUser } = require("../utils/notificationHelpers");

const populateBooking = (query) => {
  return query
    .populate("student", "name email role")
    .populate("teacher", "name email role");
};

const isBookingStudent = (booking, user) => {
  const studentId = booking.student._id || booking.student;
  return studentId.toString() === user._id.toString();
};

const isBookingTeacher = (booking, user) => {
  const teacherId = booking.teacher._id || booking.teacher;
  return teacherId.toString() === user._id.toString();
};

const updateBookingStatus = async (req, res, next, status) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    if (["accepted", "rejected", "completed"].includes(status) && !isBookingTeacher(booking, req.user)) {
      return res.status(403).json({ message: "Only the assigned teacher can update this booking" });
    }

    if (status === "cancelled" && !isBookingStudent(booking, req.user) && !isBookingTeacher(booking, req.user)) {
      return res.status(403).json({ message: "Only the booking student or teacher can cancel this booking" });
    }

    if (status === "completed" && booking.status !== "accepted") {
      return res.status(400).json({ message: "Only accepted bookings can be completed" });
    }

    if (["accepted", "rejected"].includes(status) && booking.status !== "pending") {
      return res.status(400).json({ message: "Only pending bookings can be accepted or rejected" });
    }

    if (status === "cancelled" && booking.status === "completed") {
      return res.status(400).json({ message: "Completed bookings cannot be cancelled" });
    }

    booking.status = status;
    await booking.save();

    const studentMessage = status === "accepted"
      ? `Your ${booking.subject} online session was accepted. You can now enroll in this teacher's online courses.`
      : `Your ${booking.subject} booking is now ${status}.`;

    await Promise.all([
      notifyUser(
        booking.student,
        status === "accepted" ? "Booking accepted" : "Booking updated",
        studentMessage,
        "booking",
        { actionUrl: status === "accepted" ? "/student-dashboard/find-courses" : "/student-dashboard/my-bookings" }
      ),
      notifyUser(
        booking.teacher,
        "Booking updated",
        `${req.user.name} set a ${booking.subject} booking to ${status}.`,
        "booking",
        { actionUrl: "/dashboard/schedule" }
      ),
    ]);

    const populatedBooking = await populateBooking(Booking.findById(booking._id));
    res.json({ booking: populatedBooking });
  } catch (error) {
    next(error);
  }
};

const createBooking = async (req, res, next) => {
  try {
    const { teacher, subject, mode, location, date, time, price } = req.body;

    if (!teacher || !subject || !mode || !date || !time || price === undefined) {
      return res.status(400).json({ message: "Teacher, subject, mode, date, time, and price are required" });
    }

    const teacherUser = await User.findById(teacher);

    if (!teacherUser || teacherUser.role !== "teacher") {
      return res.status(400).json({ message: "Selected teacher is invalid" });
    }

    const booking = await Booking.create({
      student: req.user._id,
      teacher,
      subject,
      mode,
      location,
      date,
      time,
      price,
    });

    await Promise.all([
      notifyUser(
        req.user._id,
        "Booking request sent",
        `Your ${subject} session request was sent.`,
        "booking",
        { actionUrl: "/student-dashboard/my-bookings" }
      ),
      notifyUser(
        teacher,
        "New booking request",
        `${req.user.name} requested a ${subject} session on ${date} at ${time}.`,
        "booking",
        { actionUrl: "/dashboard/schedule" }
      ),
    ]);

    const populatedBooking = await populateBooking(Booking.findById(booking._id));
    res.status(201).json({ booking: populatedBooking });
  } catch (error) {
    next(error);
  }
};

const getStudentBookings = async (req, res, next) => {
  try {
    const bookings = await populateBooking(
      Booking.find({ student: req.user._id }).sort({ date: 1, createdAt: 1 })
    );

    res.json({ bookings });
  } catch (error) {
    next(error);
  }
};

const getTeacherBookings = async (req, res, next) => {
  try {
    const bookings = await populateBooking(
      Booking.find({ teacher: req.user._id }).sort({ date: -1, createdAt: -1 })
    );

    res.json({ bookings });
  } catch (error) {
    next(error);
  }
};

const acceptBooking = (req, res, next) => updateBookingStatus(req, res, next, "accepted");
const rejectBooking = (req, res, next) => updateBookingStatus(req, res, next, "rejected");
const completeBooking = (req, res, next) => updateBookingStatus(req, res, next, "completed");
const cancelBooking = (req, res, next) => updateBookingStatus(req, res, next, "cancelled");

module.exports = {
  createBooking,
  getStudentBookings,
  getTeacherBookings,
  acceptBooking,
  rejectBooking,
  completeBooking,
  cancelBooking,
};
