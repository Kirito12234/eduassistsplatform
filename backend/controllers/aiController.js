const aiService = require("../services/aiService");
const AiConversation = require("../models/AiConversation");
const AiArtifact = require("../models/AiArtifact");
const { notifyUser } = require("../utils/notificationHelpers");
const fs = require("fs/promises");
const path = require("path");

const isImagePrompt = (message = "") =>
  /\b(generate|create|make|draw|show|give me|design)\b.*\b(image|picture|photo|diagram|illustration|visual|poster)\b/i.test(message) ||
  /\b(image|picture|photo|diagram|illustration|visual|poster)\b.*\b(generate|create|make|draw|show|give me|design)\b/i.test(message);

const saveGeneratedImage = async (topic, style) => {
  const generated = await aiService.generateCourseImage(topic, style);
  const uploadDir = path.join(__dirname, "..", "uploads", "documents");
  await fs.mkdir(uploadDir, { recursive: true });
  const filename = `ai-image-${Date.now()}-${Math.round(Math.random() * 1e9)}.${generated.extension}`;
  await fs.writeFile(path.join(uploadDir, filename), generated.buffer);
  return {
    provider: generated.provider,
    model: generated.model,
    imageUrl: `/uploads/documents/${filename}`,
  };
};

const ensureAiAccess = async (req, res) => {
  const subscription = req.user.subscription || {};
  const expiresAt = subscription.expiresAt ? new Date(subscription.expiresAt) : null;
  const isPremium = ["plus", "pro"].includes(subscription.plan) && subscription.status === "active";

  if (isPremium && expiresAt && expiresAt > new Date()) {
    return true;
  }

  if (isPremium && expiresAt && expiresAt <= new Date()) {
    req.user.subscription = {
      ...subscription,
      status: "expired",
    };

    const alreadyNotified = subscription.expiryNoticeSentAt &&
      new Date(subscription.expiryNoticeSentAt) >= expiresAt;

    if (!alreadyNotified) {
      req.user.subscription.expiryNoticeSentAt = new Date();
      await notifyUser(
        req.user._id,
        "Premium plan expired",
        "Your premium AI plan expired. Update your payment method from Billing to continue unlimited access.",
        "payment",
        { actionUrl: "/student-dashboard/payments" }
      );
    }

    await req.user.save();
  }

  return true;
};

const chat = async (req, res, next) => {
  try {
    if (!await ensureAiAccess(req, res)) return;
    const message = String(req.body.message || "").trim();
    if (message.length < 2) {
      return res.status(400).json({ message: "Please enter a question" });
    }

    let result = await aiService.chat(message);
    let image = null;

    if (isImagePrompt(message)) {
      image = await saveGeneratedImage(
        message,
        "student-requested educational visual, clear subject, useful for learning, polished and readable"
      );
      result = {
        ...result,
        provider: "gemini",
        data: {
          ...result.data,
          imageUrl: image.imageUrl,
          imageModel: image.model,
          generatedText:
            result.data?.generatedText ||
            `I generated an educational image related to your prompt: "${message}".`,
        },
      };
    }

    const answer = [
      result.data?.generatedText || result.data?.reply,
      image?.imageUrl ? `Image: ${image.imageUrl}` : "",
    ].filter(Boolean).join("\n\n");
    const conversation = await AiConversation.create({
      user: req.user._id,
      question: message,
      answer,
      intent: result.data?.intent,
      provider: result.provider,
    });

    res.json({ ...result, conversationId: conversation._id });
  } catch (error) {
    next(error);
  }
};

const chatHistory = async (req, res, next) => {
  try {
    const conversations = await AiConversation.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .limit(20);
    res.json({ conversations });
  } catch (error) {
    next(error);
  }
};

const clearChatHistory = async (req, res, next) => {
  try {
    await AiConversation.deleteMany({ user: req.user._id });
    res.json({ message: "AI chat history cleared" });
  } catch (error) {
    next(error);
  }
};

const saveArtifact = async (user, type, title, input, result) => {
  const artifact = await AiArtifact.create({
    user,
    type,
    title,
    input,
    output: result.data || result,
    provider: result.provider,
  });
  return { ...result, artifactId: artifact._id };
};

const getArtifacts = async (req, res, next) => {
  try {
    const filter = { user: req.user._id };
    if (req.query.type) filter.type = req.query.type;
    const artifacts = await AiArtifact.find(filter).sort({ createdAt: -1 }).limit(100);
    res.json({ artifacts });
  } catch (error) {
    next(error);
  }
};

const deleteArtifact = async (req, res, next) => {
  try {
    const artifact = await AiArtifact.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!artifact) return res.status(404).json({ message: "AI item not found" });
    res.json({ message: "AI item deleted" });
  } catch (error) {
    next(error);
  }
};

const addCourseLesson = async (req, res, next) => {
  try {
    if (!await ensureAiAccess(req, res)) return;
    const artifact = await AiArtifact.findOne({
      _id: req.params.id,
      user: req.user._id,
      type: "course",
    });

    if (!artifact) {
      return res.status(404).json({ message: "Saved AI course not found" });
    }

    const prompt = String(req.body.prompt || "").trim();
    if (prompt.length < 2) {
      return res.status(400).json({ message: "Enter a lesson prompt" });
    }

    const currentModules = Array.isArray(artifact.output?.modules) ? artifact.output.modules : [];
    const result = await aiService.generatePromptLesson(prompt, {
      courseTitle: artifact.output?.title || artifact.title,
      subject: artifact.output?.subject,
      grade: artifact.output?.grade,
      language: artifact.output?.language,
      level: req.body.level || "student self-study lesson",
      existingLessonCount: currentModules.length,
    });
    const lesson = result.data?.lesson || {
      title: prompt,
      outcome: result.data?.generatedText || `Study ${prompt}.`,
      activities: ["Review the idea", "Work one example", "Check your answer"],
      example: result.data?.generatedText || "",
      practiceQuestions: [],
      solutions: [],
    };

    artifact.output = {
      ...artifact.output,
      modules: [
        ...currentModules,
        {
          ...lesson,
          title: lesson.title || prompt,
          addedFromPrompt: prompt,
          addedAt: new Date().toISOString(),
        },
      ],
    };
    artifact.markModified("output");
    await artifact.save();

    res.status(201).json({
      artifact,
      lesson: artifact.output.modules[artifact.output.modules.length - 1],
      provider: result.provider,
      ml: result.ml,
    });
  } catch (error) {
    next(error);
  }
};

const saveArtifactAttempt = async (req, res, next) => {
  try {
    const artifact = await AiArtifact.findOne({ _id: req.params.id, user: req.user._id, type: "quiz" });
    if (!artifact) return res.status(404).json({ message: "Saved AI quiz not found" });
    const questions = artifact.output?.questions || [];
    const answers = Array.isArray(req.body.answers) ? req.body.answers : [];
    const score = questions.reduce((total, question, index) => (
      total + (answers.find((answer) => answer.questionIndex === index)?.answer === question.answer ? 1 : 0)
    ), 0);
    const attempt = { answers, score, totalMarks: questions.length, attemptedAt: new Date() };
    artifact.attempts.push(attempt);
    await artifact.save();
    res.status(201).json({ attempt });
  } catch (error) {
    next(error);
  }
};

const courseGenerator = async (req, res, next) => {
  try {
    if (!await ensureAiAccess(req, res)) return;
    const result = await aiService.generateCourse(req.body.topic, req.body.level);
    res.json(await saveArtifact(req.user._id, "course", result.data?.title || req.body.topic || "AI course", req.body, result));
  } catch (error) {
    next(error);
  }
};

const quizGenerator = async (req, res, next) => {
  try {
    if (!await ensureAiAccess(req, res)) return;
    const result = await aiService.generateQuiz(req.body.topic, req.body.totalQuestions);
    res.json(await saveArtifact(req.user._id, "quiz", `${result.data?.topic || "Revision"} quiz`, { ...req.body, totalQuestions: result.data?.questions?.length || 10 }, result));
  } catch (error) {
    next(error);
  }
};

const summaryGenerator = async (req, res, next) => {
  try {
    if (!await ensureAiAccess(req, res)) return;
    const result = await aiService.generateSummary(req.body.content);
    res.json(await saveArtifact(req.user._id, "summary", req.body.title || "Study summary", req.body, result));
  } catch (error) {
    next(error);
  }
};

const flashcardGenerator = async (req, res, next) => {
  try {
    if (!await ensureAiAccess(req, res)) return;
    if (!String(req.body.topic || "").trim()) {
      return res.status(400).json({ message: "Enter a flashcard topic" });
    }
    const result = await aiService.generateFlashcards(req.body.topic, req.body.totalCards);
    res.json(await saveArtifact(req.user._id, "flashcards", `${result.data?.topic || "Revision"} flashcards`, { ...req.body, totalCards: result.data?.flashcards?.length || 10 }, result));
  } catch (error) {
    next(error);
  }
};

const studyPlanner = async (req, res, next) => {
  try {
    if (!await ensureAiAccess(req, res)) return;
    const result = await aiService.createStudyPlanner(req.body.goal, req.body.days);
    res.json(await saveArtifact(req.user._id, "study-plan", "AI study plan", req.body, result));
  } catch (error) {
    next(error);
  }
};

const teacherTools = async (req, res, next) => {
  try {
    if (!await ensureAiAccess(req, res)) return;
    const result = await aiService.createTeacherTools(req.body.task, req.body.subject);
    res.json(await saveArtifact(req.user._id, "teacher-tool", req.body.task || "Teacher AI tool", req.body, result));
  } catch (error) {
    next(error);
  }
};

const imageGenerator = async (req, res, next) => {
  try {
    if (!await ensureAiAccess(req, res)) return;
    const generated = await saveGeneratedImage(req.body.topic, req.body.style);
    res.status(201).json({
      provider: generated.provider,
      model: generated.model,
      imageUrl: generated.imageUrl,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  chat,
  chatHistory,
  clearChatHistory,
  getArtifacts,
  deleteArtifact,
  addCourseLesson,
  saveArtifactAttempt,
  courseGenerator,
  quizGenerator,
  summaryGenerator,
  flashcardGenerator,
  studyPlanner,
  teacherTools,
  imageGenerator,
};
