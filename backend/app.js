const express = require("express");
const cors = require("cors");
const path = require("path");
const mongoose = require("mongoose");

const aiRoutes = require("./routes/aiRoutes");
const adminRoutes = require("./routes/adminRoutes");
const assignmentRoutes = require("./routes/assignmentRoutes");
const authRoutes = require("./routes/authRoutes");
const bookingRoutes = require("./routes/bookingRoutes");
const courseRoutes = require("./routes/courseRoutes");
const dashboardRoutes = require("./routes/dashboardRoutes");
const documentRoutes = require("./routes/documentRoutes");
const notificationRoutes = require("./routes/notificationRoutes");
const paymentRoutes = require("./routes/paymentRoutes");
const quizRoutes = require("./routes/quizRoutes");
const studentProfileRoutes = require("./routes/studentProfileRoutes");
const teacherProfileRoutes = require("./routes/teacherProfileRoutes");
const uploadRoutes = require("./routes/uploadRoutes");
const apiResponse = require("./middleware/apiResponse");
const errorHandler = require("./middleware/errorHandler");
const notFound = require("./middleware/notFound");

const app = express();
const envList = (value) =>
  (value || "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
const allowedOrigins = envList(process.env.CORS_ORIGINS || process.env.CLIENT_URL);
const getDatabaseName = () => mongoose.connection.name || "configured";
const apiRoutes = [
  { method: "GET", path: "/api", description: "API route index" },
  { method: "GET", path: "/api/health", description: "API health check" },
  { method: "GET", path: "/api/dashboard", description: "MongoDB dashboard summary" },
  { method: "POST", path: "/api/auth/register", description: "Register a user" },
  { method: "POST", path: "/api/auth/login", description: "Login a user" },
  { method: "POST", path: "/api/auth/logout", description: "Logout and revoke current token" },
  { method: "GET", path: "/api/auth/me", description: "Get current user" },
  { method: "GET", path: "/api/admin/analytics", description: "Admin analytics" },
  { method: "GET", path: "/api/admin/students", description: "Manage students" },
  { method: "PATCH", path: "/api/admin/students/:id", description: "Update student" },
  { method: "DELETE", path: "/api/admin/students/:id", description: "Delete student" },
  { method: "GET", path: "/api/admin/teachers", description: "Manage teachers" },
  { method: "PATCH", path: "/api/admin/teachers/:id", description: "Update teacher" },
  { method: "DELETE", path: "/api/admin/teachers/:id", description: "Delete teacher" },
  { method: "PATCH", path: "/api/admin/teachers/:id/verify", description: "Verify teacher" },
  { method: "GET", path: "/api/admin/courses", description: "Manage courses" },
  { method: "PATCH", path: "/api/admin/courses/:id", description: "Update course" },
  { method: "DELETE", path: "/api/admin/courses/:id", description: "Delete course" },
  { method: "GET", path: "/api/admin/bookings", description: "Manage bookings" },
  { method: "PATCH", path: "/api/admin/bookings/:id", description: "Update booking" },
  { method: "GET", path: "/api/admin/payments", description: "Manage payments" },
  { method: "PATCH", path: "/api/admin/payments/:id", description: "Update payment" },
  { method: "GET", path: "/api/admin/reviews", description: "Manage reviews" },
  { method: "DELETE", path: "/api/admin/reviews/:id", description: "Delete review" },
  { method: "POST", path: "/api/ai/chat", description: "AI study chat" },
  { method: "GET", path: "/api/ai/artifacts", description: "List saved AI outputs" },
  { method: "DELETE", path: "/api/ai/artifacts/:id", description: "Delete a saved AI output" },
  { method: "POST", path: "/api/ai/artifacts/:id/attempts", description: "Save a generated AI quiz attempt" },
  { method: "POST", path: "/api/ai/course-generator", description: "Generate course content" },
  { method: "POST", path: "/api/ai/quiz-generator", description: "Generate quiz content" },
  { method: "POST", path: "/api/ai/summary-generator", description: "Generate summaries" },
  { method: "POST", path: "/api/ai/flashcard-generator", description: "Generate flashcards" },
  { method: "POST", path: "/api/ai/study-planner", description: "Generate study plans" },
  { method: "POST", path: "/api/ai/teacher-tools", description: "Teacher AI tools" },
  { method: "POST", path: "/api/ai/image-generator", description: "Generate course artwork" },
  { method: "POST", path: "/api/assignments", description: "Create assignments" },
  { method: "GET", path: "/api/assignments", description: "List assignments" },
  { method: "GET", path: "/api/assignments/:id/submissions", description: "List assignment submissions" },
  { method: "POST", path: "/api/assignments/:id/submissions", description: "Submit assignments" },
  { method: "PATCH", path: "/api/assignments/submissions/:submissionId/feedback", description: "Grade submission" },
  { method: "POST", path: "/api/bookings", description: "Create bookings" },
  { method: "GET", path: "/api/bookings/student", description: "Student bookings" },
  { method: "GET", path: "/api/bookings/teacher", description: "Teacher bookings" },
  { method: "PATCH", path: "/api/bookings/:id/accept", description: "Accept booking" },
  { method: "PATCH", path: "/api/bookings/:id/reject", description: "Reject booking" },
  { method: "PATCH", path: "/api/bookings/:id/complete", description: "Complete booking" },
  { method: "PATCH", path: "/api/bookings/:id/cancel", description: "Cancel booking" },
  { method: "GET", path: "/api/courses", description: "List courses" },
  { method: "POST", path: "/api/courses", description: "Create courses" },
  { method: "GET", path: "/api/courses/:id", description: "Get course details" },
  { method: "PUT", path: "/api/courses/:id", description: "Update course" },
  { method: "DELETE", path: "/api/courses/:id", description: "Delete course" },
  { method: "POST", path: "/api/courses/:id/enroll", description: "Enroll in course" },
  { method: "POST", path: "/api/courses/:id/lessons", description: "Add course lessons" },
  { method: "POST", path: "/api/courses/:id/reviews", description: "Add course reviews" },
  { method: "GET", path: "/api/documents", description: "List user documents" },
  { method: "POST", path: "/api/documents", description: "Upload document" },
  { method: "POST", path: "/api/documents/:id/summary", description: "Generate and save document summary" },
  { method: "DELETE", path: "/api/documents/:id", description: "Delete document" },
  { method: "GET", path: "/api/notifications", description: "List notifications" },
  { method: "POST", path: "/api/notifications", description: "Create notifications" },
  { method: "PATCH", path: "/api/notifications/:id/read", description: "Mark notification read" },
  { method: "DELETE", path: "/api/notifications/:id", description: "Delete notification" },
  { method: "POST", path: "/api/payments", description: "Create payments" },
  { method: "GET", path: "/api/payments/history", description: "Payment history" },
  { method: "GET", path: "/api/payments/:id/invoice", description: "Payment invoice" },
  { method: "PATCH", path: "/api/payments/:id/confirm", description: "Confirm payment" },
  { method: "GET", path: "/api/quizzes", description: "List quizzes" },
  { method: "POST", path: "/api/quizzes", description: "Create quizzes" },
  { method: "POST", path: "/api/quizzes/:id/attempt", description: "Attempt quizzes" },
  { method: "POST", path: "/api/quizzes/results", description: "Save quiz results" },
  { method: "GET", path: "/api/quizzes/results/me", description: "Student quiz result history" },
  { method: "GET", path: "/api/student-profiles", description: "List student profiles" },
  { method: "GET", path: "/api/student-profiles/me", description: "Get current student profile" },
  { method: "POST", path: "/api/student-profiles", description: "Create student profile" },
  { method: "GET", path: "/api/student-profiles/:id", description: "Get student profile" },
  { method: "PUT", path: "/api/student-profiles/:id", description: "Update student profile" },
  { method: "DELETE", path: "/api/student-profiles/:id", description: "Delete student profile" },
  { method: "GET", path: "/api/teacher-profiles", description: "List teacher profiles" },
  { method: "POST", path: "/api/teacher-profiles", description: "Create teacher profile" },
  { method: "GET", path: "/api/teacher-profiles/:id", description: "Get teacher profile" },
  { method: "PUT", path: "/api/teacher-profiles/:id", description: "Update teacher profile" },
  { method: "DELETE", path: "/api/teacher-profiles/:id", description: "Delete teacher profile" },
  { method: "POST", path: "/api/uploads", description: "Upload files" },
];

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
        return;
      }

      callback(new Error(`CORS blocked origin: ${origin}`));
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(apiResponse);
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

app.get("/api", (req, res) => {
  res.success(
    {
      service: "EduAssist HomeTutor API",
      database: getDatabaseName(),
      routes: apiRoutes,
    },
    "Available API routes"
  );
});

app.get("/api/health", (req, res) => {
  res.success(
    {
      status: "ok",
      service: "EduAssist HomeTutor API",
      database: getDatabaseName(),
      backendUrl: process.env.BACKEND_URL,
      frontendUrl: process.env.CLIENT_URL,
    },
    "API is running"
  );
});

app.use("/api/auth", authRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/ai", aiRoutes);
app.use("/api/assignments", assignmentRoutes);
app.use("/api/bookings", bookingRoutes);
app.use("/api/courses", courseRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/documents", documentRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/quizzes", quizRoutes);
app.use("/api/student-profiles", studentProfileRoutes);
app.use("/api/teacher-profiles", teacherProfileRoutes);
app.use("/api/uploads", uploadRoutes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
