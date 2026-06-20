const Notification = require("../models/Notification");
const { safeType } = require("../utils/notificationHelpers");

const createNotification = async (req, res, next) => {
  try {
    const { user, title, message, type } = req.body;

    if (!user || !title || !message) {
      return res.status(400).json({ message: "User, title, and message are required" });
    }

    const notification = await Notification.create({
      user,
      title,
      message,
      type: safeType(type),
    });

    res.status(201).json({ notification });
  } catch (error) {
    next(error);
  }
};

const getMyNotifications = async (req, res, next) => {
  try {
    const notifications = await Notification.find({ user: req.user._id })
      .populate("course", "title category imageUrl teacher enrolledStudents")
      .sort({ createdAt: -1 });
    res.json({ notifications });
  } catch (error) {
    next(error);
  }
};

const markNotificationRead = async (req, res, next) => {
  try {
    const notification = await Notification.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      { isRead: true },
      { returnDocument: "after" }
    );

    if (!notification) {
      return res.status(404).json({ message: "Notification not found" });
    }

    res.json({ notification });
  } catch (error) {
    next(error);
  }
};

const deleteNotification = async (req, res, next) => {
  try {
    const notification = await Notification.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!notification) {
      return res.status(404).json({ message: "Notification not found" });
    }

    res.json({ message: "Notification deleted" });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createNotification,
  getMyNotifications,
  markNotificationRead,
  deleteNotification,
};
