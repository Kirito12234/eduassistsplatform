const jwt = require("jsonwebtoken");
const { randomUUID } = require("crypto");
const User = require("../models/User");
const RevokedToken = require("../models/RevokedToken");
const StudentProfile = require("../models/StudentProfile");
const TeacherProfile = require("../models/TeacherProfile");
const { notifyUser } = require("../utils/notificationHelpers");

const signToken = (userId) => {
  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is not defined");
  }

  return jwt.sign({ id: userId, jti: randomUUID() }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  });
};

const register = async (req, res, next) => {
  try {
    const { name, email, password, role } = req.body;
    const normalizedEmail = String(email || "").trim().toLowerCase();

    if (!name || !normalizedEmail || !password) {
      return res.status(400).json({ message: "Name, email, and password are required" });
    }

    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(409).json({ message: "Email is already registered" });
    }

    const user = await User.create({ name, email: normalizedEmail, password, role });
    if (user.role === "student") {
      await StudentProfile.create({
        user: user._id,
        educationLevel: "New learner",
        subjectsInterested: [],
        learningGoals: "Set learning goals from profile settings.",
        location: "Not set",
        preferredStudyTime: "Not set",
      });
    }

    if (user.role === "teacher") {
      await TeacherProfile.create({
        user: user._id,
        qualification: "New teacher",
        experience: 0,
        subjects: ["General tutoring"],
        levels: ["All levels"],
        hourlyRate: 0,
        location: "Not set",
        availability: ["Update availability in settings"],
        teachingMode: "online",
        bio: "New teacher profile created from registration.",
      });
    }

    const token = signToken(user._id);
    await notifyUser(
      user._id,
      "Account created",
      `Welcome ${user.name}. Your ${user.role} workspace is ready.`,
      "profile"
    );

    res.status(201).json({
      token,
      user: user.toJSON(),
    });
  } catch (error) {
    next(error);
  }
};

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const normalizedEmail = String(email || "").trim().toLowerCase();

    if (!normalizedEmail || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    const user = await User.findOne({ email: normalizedEmail }).select("+password");
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const token = signToken(user._id);

    res.json({
      token,
      user: user.toJSON(),
    });
  } catch (error) {
    next(error);
  }
};

const logout = async (req, res, next) => {
  try {
    if (req.auth?.jti && req.auth?.exp) {
      await RevokedToken.updateOne(
        { tokenId: req.auth.jti },
        { $setOnInsert: { tokenId: req.auth.jti, expiresAt: new Date(req.auth.exp * 1000) } },
        { upsert: true }
      );
    }

    res.json({ message: "Logged out successfully" });
  } catch (error) {
    next(error);
  }
};

const getMe = async (req, res) => {
  res.json({ user: req.user.toJSON() });
};

const updateMe = async (req, res, next) => {
  try {
    const allowedFields = ["name", "phone", "avatarUrl"];

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        req.user[field] = req.body[field];
      }
    });

    await req.user.save();
    await notifyUser(
      req.user._id,
      "Account updated",
      "Your account details were updated.",
      "profile"
    );
    res.json({ user: req.user.toJSON() });
  } catch (error) {
    next(error);
  }
};

const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ message: "Current password and new password are required" });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ message: "New password must be at least 6 characters" });
    }

    const user = await User.findById(req.user._id).select("+password");
    if (!user || !(await user.comparePassword(currentPassword))) {
      return res.status(401).json({ message: "Current password is incorrect" });
    }

    user.password = newPassword;
    await user.save();

    await notifyUser(
      user._id,
      "Password changed",
      "Your password was changed successfully.",
      "profile"
    );

    res.json({ message: "Password changed successfully" });
  } catch (error) {
    next(error);
  }
};

const uploadAvatar = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "Profile photo is required" });
    }

    const avatarUrl = `/uploads/documents/${req.file.filename}`;
    req.user.avatarUrl = avatarUrl;
    await req.user.save();

    if (req.user.role === "student") {
      await StudentProfile.findOneAndUpdate(
        { user: req.user._id },
        {
          $set: { photoUrl: avatarUrl },
          $setOnInsert: {
            user: req.user._id,
            educationLevel: "New learner",
            subjectsInterested: [],
          },
        },
        { upsert: true, returnDocument: "after", setDefaultsOnInsert: true }
      );
    }

    if (req.user.role === "teacher") {
      await TeacherProfile.findOneAndUpdate(
        { user: req.user._id },
        {
          $set: { photoUrl: avatarUrl },
          $setOnInsert: {
            user: req.user._id,
            qualification: "New teacher",
            experience: 0,
            hourlyRate: 0,
          },
        },
        { upsert: true, returnDocument: "after", setDefaultsOnInsert: true }
      );
    }

    await notifyUser(
      req.user._id,
      "Profile photo updated",
      "Your profile photo was uploaded successfully.",
      "profile"
    );

    res.status(201).json({
      avatarUrl,
      user: req.user.toJSON(),
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  register,
  login,
  logout,
  getMe,
  updateMe,
  changePassword,
  uploadAvatar,
};
