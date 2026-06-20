const Notification = require("../models/Notification");
const User = require("../models/User");

const allowedTypes = new Set([
  "info",
  "booking",
  "course",
  "payment",
  "assignment",
  "document",
  "review",
  "profile",
  "system",
]);

const safeType = (type) => (allowedTypes.has(type) ? type : "info");

const notificationMetadata = (metadata = {}) => ({
  ...(metadata.course ? { course: metadata.course } : {}),
  ...(metadata.actionUrl ? { actionUrl: metadata.actionUrl } : {}),
});

const notifyUser = async (user, title, message, type = "info", metadata = {}) => {
  if (!user || !title || !message) {
    return null;
  }

  return Notification.create({
    user,
    title,
    message,
    type: safeType(type),
    ...notificationMetadata(metadata),
  });
};

const notifyRole = async (role, title, message, type = "info", metadata = {}) => {
  const users = await User.find({ role }).select("_id");

  if (!users.length) {
    return [];
  }

  return Notification.insertMany(
    users.map((user) => ({
      user: user._id,
      title,
      message,
      type: safeType(type),
      ...notificationMetadata(metadata),
    }))
  );
};

module.exports = {
  notifyRole,
  notifyUser,
  safeType,
};
