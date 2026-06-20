const express = require("express");
const {
  uploadDocument,
  getUserDocuments,
  deleteDocument,
  summarizeDocument,
} = require("../controllers/documentController");
const protect = require("../middleware/authMiddleware");
const upload = require("../middleware/uploadMiddleware");

const router = express.Router();

router.post("/", protect, upload.single("document"), uploadDocument);
router.get("/", protect, getUserDocuments);
router.post("/:id/summary", protect, summarizeDocument);
router.delete("/:id", protect, deleteDocument);

module.exports = router;
