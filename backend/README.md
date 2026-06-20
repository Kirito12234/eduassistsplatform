# EduAssist HomeTutor Backend

Node.js, Express.js, MongoDB, Mongoose, JWT, bcryptjs, Multer, dotenv, and cors backend API.

## Setup

```bash
npm install
npm run dev
```

The API runs on `http://localhost:5000` by default.

## Environment

Update `.env` for your local setup:

```env
PORT=5000
MONGO_URI=mongodb+srv://<username>:<password>@<cluster-url>/eduassists?retryWrites=true&w=majority
JWT_SECRET=replace_with_a_long_random_secret
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
BACKEND_URL=http://localhost:5000
GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=gemini-flash-lite-latest
```

## AI / ML

The backend uses a hybrid setup:

- Gemini API generates tutoring answers, courses, quizzes, summaries, flashcards, plans, and teacher tools.
- Local ML runs inside `services/aiService.js` with no external model download. It performs keyword extraction, intent scoring, subject detection, and complexity scoring before Gemini is called.

Every AI response includes:

```js
ml: {
  local: {
    provider: "local-node-ml",
    model: "eduassist-bow-v1",
    task: "intent-keyword-subject-scoring"
  },
  llm: {
    provider: "gemini"
  }
}
```

## Routes

- `GET /api/health`
- `GET /api`
- `GET /api/dashboard`
- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`
- `POST /api/uploads`
