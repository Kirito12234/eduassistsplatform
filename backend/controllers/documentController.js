const fs = require("fs");
const path = require("path");
const Document = require("../models/Document");
const AiArtifact = require("../models/AiArtifact");
const aiService = require("../services/aiService");
const { notifyUser } = require("../utils/notificationHelpers");

const extractDocumentText = async (file) => {
  if (file.mimetype === "text/plain") return fs.readFileSync(file.path, "utf8");
  if (file.mimetype === "application/pdf") {
    const { PDFParse } = require("pdf-parse");
    const parser = new PDFParse({ data: fs.readFileSync(file.path) });
    const result = await parser.getText();
    await parser.destroy();
    return result.text || "";
  }
  if (file.mimetype === "application/vnd.openxmlformats-officedocument.wordprocessingml.document") {
    const mammoth = require("mammoth");
    const result = await mammoth.extractRawText({ path: file.path });
    return result.value || "";
  }
  return "";
};

const uploadDocument = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "Document file is required" });
    }

    const extractedText = (await extractDocumentText(req.file)).trim().slice(0, 100000);
    const category = ["class-notes", "practice-worksheet", "essay-draft"].includes(req.body.category)
      ? req.body.category
      : "class-notes";
    const document = await Document.create({
      user: req.user._id,
      title: req.body.title || req.file.originalname,
      fileUrl: `/uploads/documents/${req.file.filename}`,
      fileType: req.file.mimetype,
      fileSize: req.file.size,
      category,
      extractedText,
      contentLength: extractedText.length,
      processingStatus: extractedText ? "ready" : "limited",
    });

    await notifyUser(
      req.user._id,
      "Material uploaded",
      `${document.title} was uploaded and is ready for review.`,
      "document"
    );

    res.status(201).json({ document });
  } catch (error) {
    next(error);
  }
};

const summarizeDocument = async (req, res, next) => {
  try {
    const document = await Document.findOne({ _id: req.params.id, user: req.user._id }).select("+extractedText");
    if (!document) return res.status(404).json({ message: "Document not found" });
    if (!document.extractedText.trim()) {
      return res.status(400).json({ message: "This file has no extractable text. Upload TXT, PDF, or DOCX content for AI summary." });
    }
    const result = await aiService.generateSummary(document.extractedText);
    const summary = result.data?.generatedText || result.data?.summary;
    const artifact = await AiArtifact.create({
      user: req.user._id,
      type: "summary",
      title: `${document.title} summary`,
      input: { document: document._id, category: document.category },
      output: result.data || result,
      provider: result.provider,
    });
    document.latestSummary = summary;
    document.summaryArtifact = artifact._id;
    document.processingStatus = "summarized";
    await document.save();
    res.json({ document, artifact, ...result });
  } catch (error) {
    next(error);
  }
};

const getUserDocuments = async (req, res, next) => {
  try {
    const documents = await Document.find({ user: req.user._id }).sort({ uploadedAt: -1 });
    res.json({ documents });
  } catch (error) {
    next(error);
  }
};

const deleteDocument = async (req, res, next) => {
  try {
    const document = await Document.findOne({ _id: req.params.id, user: req.user._id });

    if (!document) {
      return res.status(404).json({ message: "Document not found" });
    }

    const filename = path.basename(document.fileUrl);
    const filePath = path.join(__dirname, "..", "uploads", "documents", filename);

    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    await document.deleteOne();
    res.json({ message: "Document deleted" });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  uploadDocument,
  getUserDocuments,
  deleteDocument,
  summarizeDocument,
};
