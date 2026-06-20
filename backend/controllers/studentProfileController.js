const StudentProfile = require("../models/StudentProfile");
const { notifyUser } = require("../utils/notificationHelpers");

const isOwnerOrAdmin = (profile, user) => {
  const profileUserId = profile.user._id || profile.user;
  return profileUserId.toString() === user._id.toString() || user.role === "admin";
};

const createStudentProfile = async (req, res, next) => {
  try {
    const allowedFields = [
      "educationLevel",
      "subjectsInterested",
      "learningGoals",
      "location",
      "guardianName",
      "guardianPhone",
      "preferredStudyTime",
      "photoUrl",
      "aiCoursePreferences",
    ];
    const updates = {};
    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) updates[field] = req.body[field];
    });
    const insertDefaults = { user: req.user._id };
    if (updates.educationLevel === undefined) insertDefaults.educationLevel = "New learner";
    const profile = await StudentProfile.findOneAndUpdate(
      { user: req.user._id },
      {
        $set: updates,
        $setOnInsert: insertDefaults,
      },
      { upsert: true, returnDocument: "after", setDefaultsOnInsert: true }
    );

    await notifyUser(
      req.user._id,
      "Student profile saved",
      "Your learner profile changes are now visible in teacher dashboards.",
      "profile"
    );

    res.status(201).json({ profile });
  } catch (error) {
    next(error);
  }
};

const getStudentProfiles = async (req, res, next) => {
  try {
    const profiles = await StudentProfile.find().populate("user", "name email role");
    res.json({ profiles });
  } catch (error) {
    next(error);
  }
};

const getMyStudentProfile = async (req, res, next) => {
  try {
    const profile = await StudentProfile.findOne({ user: req.user._id }).populate("user", "name email role");
    if (!profile) return res.status(404).json({ message: "Student profile not found" });
    res.json({ profile });
  } catch (error) {
    next(error);
  }
};

const getStudentProfile = async (req, res, next) => {
  try {
    const profile = await StudentProfile.findById(req.params.id).populate("user", "name email role");

    if (!profile) {
      return res.status(404).json({ message: "Student profile not found" });
    }

    res.json({ profile });
  } catch (error) {
    next(error);
  }
};

const updateStudentProfile = async (req, res, next) => {
  try {
    const profile = await StudentProfile.findById(req.params.id);

    if (!profile) {
      return res.status(404).json({ message: "Student profile not found" });
    }

    if (!isOwnerOrAdmin(profile, req.user)) {
      return res.status(403).json({ message: "You can only update your own profile" });
    }

    const allowedFields = [
      "educationLevel",
      "subjectsInterested",
      "learningGoals",
      "location",
      "guardianName",
      "guardianPhone",
      "preferredStudyTime",
      "aiCoursePreferences",
      "photoUrl",
    ];

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        profile[field] = req.body[field];
      }
    });

    await profile.save();
    await notifyUser(
      req.user._id,
      "Student profile updated",
      "Your learner profile changes are now visible in teacher dashboards.",
      "profile"
    );
    res.json({ profile });
  } catch (error) {
    next(error);
  }
};

const deleteStudentProfile = async (req, res, next) => {
  try {
    const profile = await StudentProfile.findById(req.params.id);

    if (!profile) {
      return res.status(404).json({ message: "Student profile not found" });
    }

    if (!isOwnerOrAdmin(profile, req.user)) {
      return res.status(403).json({ message: "You can only delete your own profile" });
    }

    await profile.deleteOne();
    res.json({ message: "Student profile deleted" });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createStudentProfile,
  getStudentProfiles,
  getMyStudentProfile,
  getStudentProfile,
  updateStudentProfile,
  deleteStudentProfile,
};
