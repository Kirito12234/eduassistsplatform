const express = require("express");
const protect = require("../middleware/authMiddleware");
const upload = require("../middleware/uploadMiddleware");

const router = express.Router();

router.post("/", protect, upload.single("file"), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: "File is required" });
  }

  res.status(201).json({
    filename: req.file.filename,
    path: `/uploads/documents/${req.file.filename}`,
    mimetype: req.file.mimetype,
    size: req.file.size,
  });
});

module.exports = router;
