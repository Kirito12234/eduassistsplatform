const TeacherProfile = require("../models/TeacherProfile");
const { notifyRole, notifyUser } = require("../utils/notificationHelpers");

const isOwnerOrAdmin = (profile, user) => {
  const profileUserId = profile.user._id || profile.user;
  return profileUserId.toString() === user._id.toString() || user.role === "admin";
};

const createTeacherProfile = async (req, res, next) => {
  try {
    const profile = await TeacherProfile.findOneAndUpdate(
      { user: req.user._id },
      {
        user: req.user._id,
        qualification: req.body.qualification || "New teacher",
        experience: req.body.experience ?? 0,
        subjects: req.body.subjects || ["General tutoring"],
        levels: req.body.levels || ["All levels"],
        hourlyRate: req.body.hourlyRate ?? 0,
        location: req.body.location,
        availability: req.body.availability || [],
        teachingMode: req.body.teachingMode || "online",
        bio: req.body.bio,
        photoUrl: req.body.photoUrl,
        verificationStatus: req.user.role === "admin" ? req.body.verificationStatus : undefined,
      },
      { upsert: true, returnDocument: "after", setDefaultsOnInsert: true }
    );

    await Promise.all([
      notifyUser(
        req.user._id,
        "Teacher profile saved",
        "Your teacher profile is visible to students.",
        "profile"
      ),
      notifyRole(
        "student",
        "Teacher profile updated",
        `${req.user.name} updated their teaching profile.`,
        "profile"
      ),
    ]);

    res.status(201).json({ profile });
  } catch (error) {
    next(error);
  }
};

const getTeacherProfiles = async (req, res, next) => {
  try {
    const profiles = await TeacherProfile.find().populate("user", "name email role");
    res.json({ profiles });
  } catch (error) {
    next(error);
  }
};

const getTeacherProfile = async (req, res, next) => {
  try {
    const profile = await TeacherProfile.findById(req.params.id).populate("user", "name email role");

    if (!profile) {
      return res.status(404).json({ message: "Teacher profile not found" });
    }

    res.json({ profile });
  } catch (error) {
    next(error);
  }
};

const updateTeacherProfile = async (req, res, next) => {
  try {
    const profile = await TeacherProfile.findById(req.params.id);

    if (!profile) {
      return res.status(404).json({ message: "Teacher profile not found" });
    }

    if (!isOwnerOrAdmin(profile, req.user)) {
      return res.status(403).json({ message: "You can only update your own profile" });
    }

    const allowedFields = [
      "qualification",
      "experience",
      "subjects",
      "levels",
      "hourlyRate",
      "location",
      "availability",
      "teachingMode",
      "bio",
      "photoUrl",
    ];

    if (req.user.role === "admin") {
      allowedFields.push("verificationStatus");
    }

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        profile[field] = req.body[field];
      }
    });

    await profile.save();
    await Promise.all([
      notifyUser(
        req.user._id,
        "Teacher profile updated",
        "Your teacher profile is visible to students.",
        "profile"
      ),
      notifyRole(
        "student",
        "Teacher profile updated",
        `${req.user.name} updated their teaching profile.`,
        "profile"
      ),
    ]);
    res.json({ profile });
  } catch (error) {
    next(error);
  }
};

const deleteTeacherProfile = async (req, res, next) => {
  try {
    const profile = await TeacherProfile.findById(req.params.id);

    if (!profile) {
      return res.status(404).json({ message: "Teacher profile not found" });
    }

    if (!isOwnerOrAdmin(profile, req.user)) {
      return res.status(403).json({ message: "You can only delete your own profile" });
    }

    await profile.deleteOne();
    res.json({ message: "Teacher profile deleted" });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createTeacherProfile,
  getTeacherProfiles,
  getTeacherProfile,
  updateTeacherProfile,
  deleteTeacherProfile,
};
