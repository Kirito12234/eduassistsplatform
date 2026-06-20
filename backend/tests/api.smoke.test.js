const assert = require("assert");
const fs = require("fs");
const path = require("path");
const mongoose = require("mongoose");
const request = require("supertest");
const { MongoMemoryServer } = require("mongodb-memory-server");

process.env.JWT_SECRET = "test_secret";
process.env.JWT_EXPIRES_IN = "1d";
process.env.CLIENT_URL = "http://localhost:5173";
process.env.BACKEND_URL = "http://localhost:5000";
process.env.GEMINI_API_KEY = "test_gemini_key";
process.env.GEMINI_MODEL = "gemini-test-model";

const originalFetch = global.fetch;
global.fetch = async (url, options = {}) => {
  const target = String(url);
  if (target.startsWith("https://generativelanguage.googleapis.com/v1beta/models/")) {
    const body = JSON.parse(options.body || "{}");
    const prompt = body.contents?.[0]?.parts?.[0]?.text || "student request";
    if (body.generationConfig?.responseModalities?.includes("IMAGE")) {
      return {
        ok: true,
        json: async () => ({
          candidates: [
            {
              content: {
                parts: [
                  {
                    inlineData: {
                      mimeType: "image/png",
                      data:
                        "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/p9sAAAAASUVORK5CYII=",
                    },
                  },
                ],
              },
            },
          ],
        }),
        text: async () => "",
      };
    }

    return {
      ok: true,
      json: async () => ({
        candidates: [
          {
            content: {
              parts: [{ text: `Mock Gemini response for: ${prompt}` }],
            },
          },
        ],
      }),
      text: async () => "",
    };
  }

  return originalFetch(url, options);
};

const app = require("../app");

const expectSuccess = (res, statusCode) => {
  assert.strictEqual(res.status, statusCode);
  assert.strictEqual(res.body.success, true);
  return res.body.data || {};
};

const expectError = (res, statusCode) => {
  assert.strictEqual(res.status, statusCode);
  assert.strictEqual(res.body.success, false);
};

const authHeader = (token) => ({ Authorization: `Bearer ${token}` });

const register = async (payload) => {
  const res = await request(app).post("/api/auth/register").send(payload);
  const data = expectSuccess(res, 201);
  return {
    token: data.token,
    user: data.user,
  };
};

const run = async () => {
  const mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());

  const uploadsDir = path.join(__dirname, "..", "uploads", "documents");
  fs.mkdirSync(uploadsDir, { recursive: true });

  try {
    const reloginUser = await register({
      name: "Relogin User",
      email: "relogin@example.com",
      password: "password123",
      role: "student",
    });
    expectSuccess(
      await request(app).post("/api/auth/logout").set(authHeader(reloginUser.token)),
      200
    );
    expectError(
      await request(app).get("/api/auth/me").set(authHeader(reloginUser.token)),
      401
    );
    const reloginSession = expectSuccess(
      await request(app).post("/api/auth/login").send({
        email: "  RELOGIN@EXAMPLE.COM  ",
        password: "password123",
      }),
      200
    );
    assert.strictEqual(reloginSession.user.email, "relogin@example.com");
    expectSuccess(
      await request(app).get("/api/auth/me").set(authHeader(reloginSession.token)),
      200
    );

    const student = await register({
      name: "Student User",
      email: "student@example.com",
      password: "password123",
      role: "student",
    });
    const teacher = await register({
      name: "Teacher User",
      email: "teacher@example.com",
      password: "password123",
      role: "teacher",
    });
    const admin = await register({
      name: "Admin User",
      email: "admin@example.com",
      password: "password123",
      role: "admin",
    });

    expectSuccess(
      await request(app).post("/api/auth/login").send({
        email: "student@example.com",
        password: "password123",
      }),
      200
    );
    expectSuccess(await request(app).get("/api/auth/me").set(authHeader(student.token)), 200);
    expectSuccess(
      await request(app)
        .patch("/api/auth/me")
        .set(authHeader(student.token))
        .send({ name: "Student Updated", phone: "9800000000" }),
      200
    );
    expectSuccess(
      await request(app)
        .patch("/api/auth/change-password")
        .set(authHeader(student.token))
        .send({ currentPassword: "password123", newPassword: "password456" }),
      200
    );
    const avatarFixturePath = path.join(__dirname, "avatar.png");
    fs.writeFileSync(
      avatarFixturePath,
      Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/p9sAAAAASUVORK5CYII=", "base64")
    );
    expectSuccess(
      await request(app)
        .post("/api/auth/me/avatar")
        .set(authHeader(student.token))
        .attach("avatar", avatarFixturePath),
      201
    );
    fs.unlinkSync(avatarFixturePath);
    expectError(
      await request(app)
        .post("/api/courses")
        .set(authHeader(student.token))
        .send({ title: "Blocked", description: "Student cannot create" }),
      403
    );

    const teacherProfile = expectSuccess(
      await request(app)
        .post("/api/teacher-profiles")
        .set(authHeader(teacher.token))
        .send({
          qualification: "M.Ed",
          experience: 5,
          subjects: ["Math"],
          levels: ["Grade 10"],
          hourlyRate: 1200,
          location: "Kathmandu",
          availability: ["Monday"],
          teachingMode: "hybrid",
        }),
      201
    ).profile;
    assert.ok(teacherProfile._id);

    const studentProfile = expectSuccess(
      await request(app)
        .post("/api/student-profiles")
        .set(authHeader(student.token))
        .send({
          educationLevel: "Grade 10",
          subjectsInterested: ["Math"],
          learningGoals: "Improve algebra",
          location: "Kathmandu",
        }),
      201
    ).profile;
    assert.ok(studentProfile._id);
    const savedPlannerPreferences = expectSuccess(
      await request(app)
        .post("/api/student-profiles")
        .set(authHeader(student.token))
        .send({
          subjectsInterested: ["Physics"],
          learningGoals: "Raise my exam score",
          preferredStudyTime: "4 hours",
          aiCoursePreferences: {
            topic: "Physics exam prep",
            goal: "Raise my exam score",
            hoursPerWeek: "4 hours",
            preferredFormat: "Online live",
            updatedAt: new Date().toISOString(),
          },
        }),
      201
    ).profile;
    assert.strictEqual(savedPlannerPreferences.educationLevel, "Grade 10");
    assert.strictEqual(savedPlannerPreferences.aiCoursePreferences.topic, "Physics exam prep");
    const myStudentProfile = expectSuccess(
      await request(app).get("/api/student-profiles/me").set(authHeader(student.token)),
      200
    ).profile;
    assert.strictEqual(myStudentProfile.aiCoursePreferences.preferredFormat, "Online live");

    const course = expectSuccess(
      await request(app)
        .post("/api/courses")
        .set(authHeader(teacher.token))
        .send({
          title: "Algebra Basics",
          description: "Foundational algebra course",
          category: "Math",
          price: 1500,
        }),
      201
    ).course;
    const createdCourseDetail = expectSuccess(
      await request(app).get(`/api/courses/${course._id}`).set(authHeader(teacher.token)),
      200
    );
    assert.strictEqual(createdCourseDetail.lessons.length, 1);
    assert.strictEqual(createdCourseDetail.lessons[0].title, "Introduction to Algebra Basics");
    const aiCourse = expectSuccess(
      await request(app)
        .post("/api/courses")
        .set(authHeader(teacher.token))
        .send({
          title: "AI Geometry",
          description: "Generated geometry course",
          category: "Math",
          creationType: "ai",
          level: "School learner",
          format: "AI-guided with teacher support",
          lessons: [
            { title: "Angles", content: "Angle lesson with questions and solutions", order: 1 },
            { title: "Triangles", content: "Triangle lesson with worked examples", order: 2 },
          ],
        }),
      201
    );
    assert.strictEqual(aiCourse.lessonsCreated, 2);
    assert.strictEqual(aiCourse.course.creationType, "ai");
    const aiCourseDetail = expectSuccess(
      await request(app).get(`/api/courses/${aiCourse.course._id}`).set(authHeader(teacher.token)),
      200
    );
    assert.strictEqual(aiCourseDetail.lessons.length, 2);
    assert.strictEqual(aiCourseDetail.lessons[1].title, "Triangles");
    const courseNotification = expectSuccess(
      await request(app).get("/api/notifications").set(authHeader(student.token)),
      200
    ).notifications.find((item) => item.course?._id === course._id.toString());
    assert.ok(courseNotification);
    assert.strictEqual(courseNotification.actionUrl, "/student-dashboard/find-courses");
    const courseCatalog = expectSuccess(await request(app).get("/api/courses"), 200);
    const aiCatalogCourse = courseCatalog.courses.find((item) => item._id === aiCourse.course._id);
    assert.strictEqual(aiCatalogCourse.creationType, "ai");
    assert.strictEqual(aiCatalogCourse.lessonCount, 2);
    const searchedCourses = expectSuccess(await request(app).get("/api/courses?q=algebra"), 200);
    assert.ok(searchedCourses.courses.some((item) => item.title === "Algebra Basics"));
    const missingCourses = expectSuccess(await request(app).get("/api/courses?q=not-a-real-course"), 200);
    assert.strictEqual(missingCourses.courses.length, 0);
    expectError(await request(app).get(`/api/courses/${course._id}`).set(authHeader(student.token)), 403);
    const booking = expectSuccess(
      await request(app)
        .post("/api/bookings")
        .set(authHeader(student.token))
        .send({
          teacher: teacher.user._id,
          subject: "Math",
          mode: "online",
          location: "Zoom",
          date: "2026-06-01",
          time: "10:00",
          price: 1200,
        }),
      201
    ).booking;
    expectSuccess(await request(app).patch(`/api/bookings/${booking._id}/accept`).set(authHeader(teacher.token)), 200);
    expectSuccess(
      await request(app)
        .post(`/api/courses/${course._id}/enroll`)
        .set(authHeader(student.token)),
      200
    );
    expectSuccess(await request(app).get(`/api/courses/${course._id}`).set(authHeader(student.token)), 200);
    expectSuccess(
      await request(app)
        .post(`/api/courses/${course._id}/lessons`)
        .set(authHeader(teacher.token))
        .send({ title: "Lesson 1", content: "Variables", order: 1 }),
      201
    );
    const review = expectSuccess(
      await request(app)
        .post(`/api/courses/${course._id}/reviews`)
        .set(authHeader(student.token))
        .send({ rating: 5, comment: "Great course" }),
      201
    ).review;
    const myReviews = expectSuccess(
      await request(app).get("/api/courses/reviews/me").set(authHeader(student.token)),
      200
    ).reviews;
    assert.ok(myReviews.some((item) => item._id === review._id));

    const studentBookings = expectSuccess(
      await request(app).get("/api/bookings/student").set(authHeader(student.token)),
      200
    );
    assert.strictEqual(studentBookings.bookings.length, 1);
    assert.strictEqual(studentBookings.bookings[0].student.name, "Student Updated");
    const otherStudentBookings = expectSuccess(
      await request(app).get("/api/bookings/student").set(authHeader(reloginSession.token)),
      200
    );
    assert.strictEqual(otherStudentBookings.bookings.length, 0);
    expectSuccess(await request(app).get("/api/bookings/teacher").set(authHeader(teacher.token)), 200);
    expectSuccess(await request(app).patch(`/api/bookings/${booking._id}/complete`).set(authHeader(teacher.token)), 200);

    const payment = expectSuccess(
      await request(app)
        .post("/api/payments")
        .set(authHeader(student.token))
        .send({ course: course._id, amount: 1500, method: "bank_transfer" }),
      201
    ).payment;
    const planPayment = expectSuccess(
      await request(app)
        .post("/api/payments")
        .set(authHeader(student.token))
        .send({
          plan: { code: "plus", name: "Plus premium plan", cadence: "month" },
          amount: 20,
          method: "paypal",
        }),
      201
    ).payment;
    assert.strictEqual(planPayment.plan.name, "Plus premium plan");
    assert.strictEqual(planPayment.method, "paypal");
    expectSuccess(
      await request(app)
        .patch(`/api/payments/${planPayment._id}/confirm`)
        .set(authHeader(student.token))
        .send({ transactionId: "PAYPAL-PLAN-TEST" }),
      200
    );
    expectSuccess(
      await request(app)
        .patch(`/api/payments/${payment._id}/confirm`)
        .set(authHeader(student.token))
        .send({ transactionId: "TEST-TXN-1" }),
      200
    );
    expectSuccess(await request(app).get("/api/payments/history").set(authHeader(student.token)), 200);
    expectSuccess(await request(app).get(`/api/payments/${payment._id}/invoice`).set(authHeader(student.token)), 200);

    const fixturePath = path.join(__dirname, "fixture.txt");
    fs.writeFileSync(fixturePath, "smoke upload");
    const document = expectSuccess(
      await request(app)
        .post("/api/documents")
        .set(authHeader(student.token))
        .field("title", "Smoke Document")
        .field("category", "class-notes")
        .attach("document", fixturePath),
      201
    ).document;
    assert.strictEqual(document.category, "class-notes");
    assert.strictEqual(document.processingStatus, "ready");
    assert.ok(document.contentLength > 0);
    const documentSummary = expectSuccess(
      await request(app).post(`/api/documents/${document._id}/summary`).set(authHeader(student.token)),
      200
    );
    assert.ok(documentSummary.document.latestSummary);
    assert.strictEqual(documentSummary.document.processingStatus, "summarized");
    assert.strictEqual(documentSummary.artifact.type, "summary");
    const studentDocuments = expectSuccess(
      await request(app).get("/api/documents").set(authHeader(student.token)),
      200
    );
    assert.strictEqual(studentDocuments.documents.length, 1);
    const isolatedDocuments = expectSuccess(
      await request(app).get("/api/documents").set(authHeader(reloginSession.token)),
      200
    );
    assert.strictEqual(isolatedDocuments.documents.length, 0);
    expectSuccess(await request(app).delete(`/api/documents/${document._id}`).set(authHeader(student.token)), 200);
    fs.unlinkSync(fixturePath);

    const aiRoutes = [
      ["chat", { message: "Help me study" }],
      ["course-generator", { topic: "Math", level: "beginner" }],
      ["quiz-generator", { topic: "Algebra", totalQuestions: 2 }],
      ["summary-generator", { content: "Long notes" }],
      ["flashcard-generator", { topic: "Geometry", totalCards: 2 }],
      ["study-planner", { goal: "Exam prep", days: 2 }],
      ["teacher-tools", { task: "lesson plan", subject: "Math" }],
    ];
    const aiResponses = {};
    for (const [route, body] of aiRoutes) {
      const data = expectSuccess(
        await request(app).post(`/api/ai/${route}`).set(authHeader(student.token)).send(body),
        200
      );
      assert.strictEqual(data.provider, "gemini");
      aiResponses[route] = data;
    }
    const aiArtifacts = expectSuccess(
      await request(app).get("/api/ai/artifacts").set(authHeader(student.token)),
      200
    );
    assert.ok(aiArtifacts.artifacts.length >= 6);
    assert.ok(aiArtifacts.artifacts.some((item) => item.type === "course"));
    const savedAiCourse = aiArtifacts.artifacts.find((item) => item.type === "course");
    const aiCourseLesson = expectSuccess(
      await request(app)
        .post(`/api/ai/artifacts/${savedAiCourse._id}/lessons`)
        .set(authHeader(student.token))
        .send({ prompt: "Add a focused lesson about exam revision strategy" }),
      201
    );
    assert.ok(aiCourseLesson.lesson.title);
    assert.strictEqual(aiCourseLesson.artifact.output.modules.length, savedAiCourse.output.modules.length + 1);
    const kabitaLesson = expectSuccess(
      await request(app)
        .post(`/api/ai/artifacts/${savedAiCourse._id}/lessons`)
        .set(authHeader(student.token))
        .send({ prompt: "kabita" }),
      201
    );
    assert.strictEqual(kabitaLesson.lesson.responseType, "poem");
    assert.ok(/कविता|Poem/i.test(kabitaLesson.lesson.title));
    assert.ok(kabitaLesson.lesson.example.length > 20);
    assert.ok(aiArtifacts.artifacts.some((item) => item.type === "quiz"));
    assert.ok(aiArtifacts.artifacts.some((item) => item.type === "summary"));
    assert.ok(aiArtifacts.artifacts.some((item) => item.type === "flashcards"));
    const defaultFlashcards = expectSuccess(
      await request(app)
        .post("/api/ai/flashcard-generator")
        .set(authHeader(student.token))
        .send({ topic: "Newton laws" }),
      200
    );
    assert.strictEqual(defaultFlashcards.data.flashcards.length, 10);
    assert.strictEqual(defaultFlashcards.data.topic, "Newton laws");
    const twentyFlashcards = expectSuccess(
      await request(app)
        .post("/api/ai/flashcard-generator")
        .set(authHeader(student.token))
        .send({ topic: "Generate 20 flashcards about photosynthesis" }),
      200
    );
    assert.strictEqual(twentyFlashcards.data.flashcards.length, 20);
    assert.strictEqual(twentyFlashcards.data.topic, "photosynthesis");
    const hundredFlashcards = expectSuccess(
      await request(app)
        .post("/api/ai/flashcard-generator")
        .set(authHeader(student.token))
        .send({ topic: "algebra 100 cards" }),
      200
    );
    assert.strictEqual(hundredFlashcards.data.flashcards.length, 100);
    const cappedFlashcards = expectSuccess(
      await request(app)
        .post("/api/ai/flashcard-generator")
        .set(authHeader(student.token))
        .send({ topic: "geometry 150 cards" }),
      200
    );
    assert.strictEqual(cappedFlashcards.data.flashcards.length, 100);
    expectError(
      await request(app)
        .post("/api/ai/flashcard-generator")
        .set(authHeader(student.token))
        .send({ topic: "" }),
      400
    );
    assert.ok(aiArtifacts.artifacts.some((item) => item.type === "study-plan"));
    const defaultQuiz = expectSuccess(
      await request(app)
        .post("/api/ai/quiz-generator")
        .set(authHeader(student.token))
        .send({ topic: "quadratic equations" }),
      200
    );
    assert.strictEqual(defaultQuiz.data.questions.length, 10);
    assert.strictEqual(defaultQuiz.data.topic, "quadratic equations");
    const twentyQuestionQuiz = expectSuccess(
      await request(app)
        .post("/api/ai/quiz-generator")
        .set(authHeader(student.token))
        .send({ topic: "Generate 20 questions about photosynthesis" }),
      200
    );
    assert.strictEqual(twentyQuestionQuiz.data.questions.length, 20);
    assert.strictEqual(twentyQuestionQuiz.data.topic, "photosynthesis");
    const hundredQuestionQuiz = expectSuccess(
      await request(app)
        .post("/api/ai/quiz-generator")
        .set(authHeader(student.token))
        .send({ topic: "algebra 100 questions" }),
      200
    );
    assert.strictEqual(hundredQuestionQuiz.data.questions.length, 100);
    const cappedQuiz = expectSuccess(
      await request(app)
        .post("/api/ai/quiz-generator")
        .set(authHeader(student.token))
        .send({ topic: "geometry 150 questions" }),
      200
    );
    assert.strictEqual(cappedQuiz.data.questions.length, 100);
    const savedQuizArtifacts = expectSuccess(
      await request(app).get("/api/ai/artifacts?type=quiz").set(authHeader(student.token)),
      200
    );
    assert.ok(savedQuizArtifacts.artifacts.some((item) => item.output.questions.length === 100));
    const savedAiQuiz = aiArtifacts.artifacts.find((item) => item.type === "quiz");
    const savedAttempt = expectSuccess(
      await request(app)
        .post(`/api/ai/artifacts/${savedAiQuiz._id}/attempts`)
        .set(authHeader(student.token))
        .send({ answers: savedAiQuiz.output.questions.map((question, index) => ({ questionIndex: index, answer: question.answer })) }),
      201
    );
    assert.strictEqual(savedAttempt.attempt.score, savedAiQuiz.output.questions.length);
    const isolatedArtifacts = expectSuccess(
      await request(app).get("/api/ai/artifacts").set(authHeader(reloginSession.token)),
      200
    );
    assert.strictEqual(isolatedArtifacts.artifacts.length, 0);
    expectSuccess(
      await request(app).delete(`/api/ai/artifacts/${aiArtifacts.artifacts[0]._id}`).set(authHeader(student.token)),
      200
    );
    const chatHistory = expectSuccess(
      await request(app).get("/api/ai/chat/history").set(authHeader(student.token)),
      200
    );
    assert.ok(chatHistory.conversations.some((item) => item.question === "Help me study"));
    const imageChat = expectSuccess(
      await request(app)
        .post("/api/ai/chat")
        .set(authHeader(student.token))
        .send({ message: "Generate a diagram image about plant cells" }),
      200
    );
    assert.ok(imageChat.data.imageUrl.startsWith("/uploads/documents/ai-image-"));
    assert.ok(fs.existsSync(path.join(__dirname, "..", imageChat.data.imageUrl)));
    fs.unlinkSync(path.join(__dirname, "..", imageChat.data.imageUrl));
    expectSuccess(
      await request(app).delete("/api/ai/chat/history").set(authHeader(student.token)),
      200
    );
    const clearedChatHistory = expectSuccess(
      await request(app).get("/api/ai/chat/history").set(authHeader(student.token)),
      200
    );
    assert.strictEqual(clearedChatHistory.conversations.length, 0);
    assert.ok(aiResponses["study-planner"].data.plan[0].successCheck);
    assert.ok(aiResponses["teacher-tools"].data.lessonPlan);
    const interventionOutput = expectSuccess(
      await request(app)
        .post("/api/ai/teacher-tools")
        .set(authHeader(teacher.token))
        .send({ task: "Create intervention for a fractions learning gap", subject: "Math" }),
      200
    );
    assert.strictEqual(interventionOutput.data.mode, "intervention");
    assert.ok(interventionOutput.data.intervention.actions.length >= 3);
    const generatedImage = expectSuccess(
      await request(app)
        .post("/api/ai/image-generator")
        .set(authHeader(teacher.token))
        .send({ topic: "Algebra Basics" }),
      201
    );
    assert.ok(generatedImage.imageUrl.startsWith("/uploads/documents/ai-image-"));
    assert.ok(fs.existsSync(path.join(__dirname, "..", generatedImage.imageUrl)));
    fs.unlinkSync(path.join(__dirname, "..", generatedImage.imageUrl));

    const quiz = expectSuccess(
      await request(app)
        .post("/api/quizzes")
        .set(authHeader(teacher.token))
        .send({
          course: course._id,
          title: "Algebra Quiz",
          questions: [
            {
              question: "2 + 2?",
              options: ["3", "4"],
              correctAnswer: "4",
              marks: 2,
            },
          ],
        }),
      201
    ).quiz;
    expectSuccess(
      await request(app)
        .post(`/api/quizzes/${quiz._id}/attempt`)
        .set(authHeader(student.token))
        .send({ answers: [{ questionIndex: 0, answer: "4" }] }),
      201
    );
    const quizHistory = expectSuccess(
      await request(app).get("/api/quizzes/results/me").set(authHeader(student.token)),
      200
    );
    assert.ok(quizHistory.results.length >= 1);
    expectSuccess(
      await request(app)
        .post("/api/quizzes/results")
        .set(authHeader(student.token))
        .send({ quiz: quiz._id, answers: [], score: 1, totalMarks: 2 }),
      201
    );

    const assignment = expectSuccess(
      await request(app)
        .post("/api/assignments")
        .set(authHeader(teacher.token))
        .send({
          course: course._id,
          title: "Homework 1",
          description: "Solve questions",
          totalMarks: 10,
        }),
      201
    ).assignment;
    expectSuccess(await request(app).get("/api/assignments").set(authHeader(teacher.token)), 200);
    const submission = expectSuccess(
      await request(app)
        .post(`/api/assignments/${assignment._id}/submissions`)
        .set(authHeader(student.token))
        .send({ content: "My answers" }),
      201
    ).submission;
    expectSuccess(
      await request(app).get(`/api/assignments/${assignment._id}/submissions`).set(authHeader(teacher.token)),
      200
    );
    expectSuccess(
      await request(app)
        .patch(`/api/assignments/submissions/${submission._id}/feedback`)
        .set(authHeader(teacher.token))
        .send({ feedback: "Good work", grade: 9 }),
      200
    );

    const notification = expectSuccess(
      await request(app)
        .post("/api/notifications")
        .set(authHeader(admin.token))
        .send({
          user: student.user._id,
          title: "Welcome",
          message: "Your account is ready",
          type: "system",
        }),
      201
    ).notification;
    expectSuccess(await request(app).get("/api/notifications").set(authHeader(student.token)), 200);
    expectSuccess(
      await request(app).patch(`/api/notifications/${notification._id}/read`).set(authHeader(student.token)),
      200
    );
    expectSuccess(
      await request(app).delete(`/api/notifications/${notification._id}`).set(authHeader(student.token)),
      200
    );

    expectSuccess(await request(app).get("/api/admin/analytics").set(authHeader(admin.token)), 200);
    expectSuccess(await request(app).get("/api/admin/students").set(authHeader(admin.token)), 200);
    expectSuccess(await request(app).get("/api/admin/teachers").set(authHeader(admin.token)), 200);
    expectSuccess(
      await request(app)
        .patch(`/api/admin/teachers/${teacher.user._id}/verify`)
        .set(authHeader(admin.token))
        .send({ verificationStatus: "verified" }),
      200
    );
    expectSuccess(await request(app).get("/api/admin/courses").set(authHeader(admin.token)), 200);
    expectSuccess(await request(app).get("/api/admin/bookings").set(authHeader(admin.token)), 200);
    expectSuccess(await request(app).get("/api/admin/payments").set(authHeader(admin.token)), 200);
    expectSuccess(await request(app).get("/api/admin/reviews").set(authHeader(admin.token)), 200);
    expectSuccess(
      await request(app)
        .patch(`/api/admin/courses/${course._id}`)
        .set(authHeader(admin.token))
        .send({ isPublished: false }),
      200
    );
    expectSuccess(
      await request(app)
        .patch(`/api/admin/bookings/${booking._id}`)
        .set(authHeader(admin.token))
        .send({ status: "completed" }),
      200
    );
    expectSuccess(
      await request(app)
        .patch(`/api/admin/payments/${payment._id}`)
        .set(authHeader(admin.token))
        .send({ status: "confirmed" }),
      200
    );
    expectSuccess(await request(app).delete(`/api/admin/reviews/${review._id}`).set(authHeader(admin.token)), 200);

    console.log("All backend API smoke tests passed");
  } finally {
    await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
    await mongo.stop();
  }
};

run().catch((error) => {
  console.error(error);
  process.exit(1);
});
