const GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-flash-lite-latest";
const GEMINI_IMAGE_MODEL = process.env.GEMINI_IMAGE_MODEL || GEMINI_MODEL;
const GEMINI_API_BASE_URL = "https://generativelanguage.googleapis.com/v1beta";

const stopWords = new Set([
  "and",
  "for",
  "from",
  "the",
  "this",
  "that",
  "with",
  "your",
  "into",
  "about",
  "before",
  "after",
  "study",
  "learn",
  "course",
  "what",
  "who",
  "when",
  "where",
  "why",
  "explain",
  "define",
  "important",
  "importance",
]);

const normalizeText = (value = "") => String(value).trim();

const extractKeywords = (text, limit = 6) => {
  const counts = normalizeText(text)
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, " ")
    .split(/\s+/)
    .filter((word) => word.length > 2 && !stopWords.has(word))
    .reduce((acc, word) => {
      acc[word] = (acc[word] || 0) + 1;
      return acc;
    }, {});

  return Object.entries(counts)
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, limit)
    .map(([word]) => word);
};

const escapeXml = (value = "") => String(value)
  .replace(/&/g, "&amp;")
  .replace(/</g, "&lt;")
  .replace(/>/g, "&gt;")
  .replace(/"/g, "&quot;")
  .replace(/'/g, "&apos;");

const topicPalette = (topic = "") => {
  const text = topic.toLowerCase();
  if (/(math|algebra|geometry|calculus|number)/.test(text)) return ["#4f46e5", "#8b5cf6", "#f59e0b"];
  if (/(science|physics|chemistry|biology)/.test(text)) return ["#0369a1", "#06b6d4", "#22c55e"];
  if (/(code|computer|program|technology)/.test(text)) return ["#0f172a", "#334155", "#38bdf8"];
  if (/(english|writing|language|literature)/.test(text)) return ["#be123c", "#f43f5e", "#fb923c"];
  return ["#4338ca", "#7c3aed", "#0ea5e9"];
};

const createFallbackCourseImage = (topic) => {
  const cleanTopic = normalizeText(topic) || "Personalized Learning";
  const [primary, secondary, accent] = topicPalette(cleanTopic);
  const words = cleanTopic.split(/\s+/).slice(0, 5);
  const firstLine = escapeXml(words.slice(0, 3).join(" "));
  const secondLine = escapeXml(words.slice(3).join(" "));
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="1536" height="1024" viewBox="0 0 1536 1024">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${primary}"/><stop offset="1" stop-color="${secondary}"/>
    </linearGradient>
    <filter id="blur"><feGaussianBlur stdDeviation="55"/></filter>
  </defs>
  <rect width="1536" height="1024" rx="64" fill="url(#bg)"/>
  <circle cx="1270" cy="190" r="210" fill="${accent}" opacity=".45" filter="url(#blur)"/>
  <circle cx="250" cy="870" r="260" fill="#ffffff" opacity=".16" filter="url(#blur)"/>
  <g transform="translate(170 175)">
    <rect width="1196" height="674" rx="48" fill="#ffffff" opacity=".12" stroke="#ffffff" stroke-opacity=".3"/>
    <path d="M165 180h250c50 0 90 40 90 90v250H255c-50 0-90-40-90-90V180Z" fill="#ffffff" opacity=".92"/>
    <path d="M505 270c0-50 40-90 90-90h250v250c0 50-40 90-90 90H505V270Z" fill="#ffffff" opacity=".72"/>
    <path d="M505 270v250M505 270c-42-35-82-52-120-52M505 270c42-35 82-52 120-52" fill="none" stroke="${primary}" stroke-width="22" stroke-linecap="round"/>
    <text x="930" y="250" text-anchor="middle" fill="#ffffff" font-family="Arial, sans-serif" font-size="40" font-weight="700" letter-spacing="6">EDUASSIST</text>
    <text x="930" y="355" text-anchor="middle" fill="#ffffff" font-family="Arial, sans-serif" font-size="68" font-weight="800">${firstLine}</text>
    ${secondLine ? `<text x="930" y="435" text-anchor="middle" fill="#ffffff" font-family="Arial, sans-serif" font-size="58" font-weight="700">${secondLine}</text>` : ""}
    <text x="930" y="515" text-anchor="middle" fill="#ffffff" opacity=".82" font-family="Arial, sans-serif" font-size="28">Personalized home tutoring course</text>
  </g>
</svg>`;
};

const classifyIntent = (message = "") => {
  const text = message.toLowerCase();

  if (/(quiz|question|practice|test)/.test(text)) return "practice";
  if (/(plan|schedule|routine|time)/.test(text)) return "planning";
  if (/(summar|notes|flashcard|revise|revision)/.test(text)) return "revision";
  if (/(explain|why|how|concept)/.test(text)) return "explanation";

  return "general";
};

const tokenize = (text = "") =>
  normalizeText(text)
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, " ")
    .split(/\s+/)
    .filter((word) => word.length > 2 && !stopWords.has(word));

const textVector = (text = "") =>
  tokenize(text).reduce((acc, word) => {
    acc[word] = (acc[word] || 0) + 1;
    return acc;
  }, {});

const cosineSimilarity = (a, b) => {
  const words = new Set([...Object.keys(a), ...Object.keys(b)]);
  let dot = 0;
  let aMag = 0;
  let bMag = 0;

  words.forEach((word) => {
    const aValue = a[word] || 0;
    const bValue = b[word] || 0;
    dot += aValue * bValue;
    aMag += aValue * aValue;
    bMag += bValue * bValue;
  });

  return aMag && bMag ? dot / (Math.sqrt(aMag) * Math.sqrt(bMag)) : 0;
};

const detectSubject = (text = "") => {
  const lower = text.toLowerCase();
  if (/(math|algebra|geometry|calculus|quadratic|multiplication|fraction|number)/.test(lower)) return "Math";
  if (/(science|physics|chemistry|biology|photosynthesis|force|cell|energy)/.test(lower)) return "Science";
  if (/(english|essay|poem|writing|grammar|literature|summary)/.test(lower)) return "English";
  if (/(code|coding|program|javascript|python|web|computer)/.test(lower)) return "Computer Science";
  if (/(nepali|nepal[iy]|कविता|नेपाली)/i.test(text)) return "Nepali";
  return "General study";
};

const runLocalMl = (text, labels = []) => {
  const cleanText = normalizeText(text);
  const sourceVector = textVector(cleanText);
  const rankedLabels = labels.map((label) => ({
    label,
    score: Number(cosineSimilarity(sourceVector, textVector(label)).toFixed(4)),
  })).sort((a, b) => b.score - a.score || a.label.localeCompare(b.label));
  const keywords = extractKeywords(cleanText, 8);
  const tokenCount = tokenize(cleanText).length;

  return {
    enabled: true,
    provider: "local-node-ml",
    model: "eduassist-bow-v1",
    task: "intent-keyword-subject-scoring",
    topMatch: rankedLabels[0] || null,
    rankedLabels,
    keywords,
    subject: detectSubject(cleanText),
    complexity: tokenCount > 28 ? "advanced" : tokenCount > 12 ? "intermediate" : "beginner",
  };
};

const requireGeminiKey = () => {
  if (!process.env.GEMINI_API_KEY) {
    const error = new Error("GEMINI_API_KEY is not configured. Add your Gemini API key to backend/.env.");
    error.statusCode = 503;
    throw error;
  }
};

const geminiEndpoint = (model, method = "generateContent") =>
  `${GEMINI_API_BASE_URL}/models/${encodeURIComponent(model)}:${method}`;

const parseGeminiText = (data = {}) =>
  data.candidates
    ?.flatMap((candidate) => candidate.content?.parts || [])
    .map((part) => part.text)
    .filter(Boolean)
    .join("\n")
    .trim() || "";

const parseGeminiInlineData = (data = {}) =>
  data.candidates
    ?.flatMap((candidate) => candidate.content?.parts || [])
    .map((part) => part.inlineData || part.inline_data)
    .find((inlineData) => inlineData?.data);

const callLlm = async (systemPrompt, userPrompt) => {
  requireGeminiKey();

  const response = await fetch(geminiEndpoint(GEMINI_MODEL), {
    method: "POST",
    headers: {
      "x-goog-api-key": process.env.GEMINI_API_KEY,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      systemInstruction: {
        parts: [{ text: systemPrompt }],
      },
      contents: [
        {
          role: "user",
          parts: [{ text: userPrompt }],
        },
      ],
      generationConfig: {
        maxOutputTokens: 600,
        temperature: 0.4,
      },
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    let message = `Gemini request failed: ${response.status} ${errorText}`;
    try {
      const payload = JSON.parse(errorText);
      if (response.status === 401 || response.status === 403) {
        message = "Gemini API key is invalid or does not have access. Check GEMINI_API_KEY in backend/.env.";
      } else if (response.status === 429) {
        message = "Gemini API quota is exhausted or rate limited. Wait, enable billing, or use another Gemini API key.";
      } else if (response.status === 401) {
        message = "Gemini API key is invalid. Check GEMINI_API_KEY in backend/.env.";
      } else if (payload.error?.message) {
        message = payload.error.message;
      }
    } catch {
      // Keep the raw Gemini response when it is not JSON.
    }
    const error = new Error(message);
    error.statusCode = response.status === 429 ? 402 : response.status;
    throw error;
  }

  const data = await response.json();

  return {
    provider: "gemini",
    model: GEMINI_MODEL,
    text: parseGeminiText(data),
  };
};

const buildResponse = async (type, input, data, mlText, labels, llmPrompt, llmOverride = undefined) => {
  let llm = llmOverride === undefined ? null : llmOverride;
  const localMl = runLocalMl(mlText || llmPrompt || "", labels);

  if (llmOverride === undefined) {
    llm = await callLlm(
      "You are EduAssist, a concise Gemini-powered home tutoring assistant. Return practical, student-safe academic help.",
      [
        llmPrompt || mlText,
        "",
        "Local ML context:",
        `- Subject: ${localMl.subject}`,
        `- Intent: ${localMl.topMatch?.label || type}`,
        `- Keywords: ${localMl.keywords.join(", ") || "none"}`,
        `- Complexity: ${localMl.complexity}`,
      ].join("\n")
    );
  }

  if (!llm?.text) {
    const error = new Error(llm?.error || "Gemini did not return a usable answer.");
    error.statusCode = 502;
    throw error;
  }

  return {
    provider: "gemini",
    type,
    input,
    ml: {
      local: localMl,
      llm,
    },
    data: {
      ...data,
      generatedText: llm.text,
    },
  };
};

const chat = async (message) => {
  const cleanMessage = normalizeText(message);
  const keywords = extractKeywords(message);
  const intent = classifyIntent(message);
  const topic = keywords.slice(0, 3).join(", ") || "your topic";

  const generatedAnswer = await callLlm(
    "You are EduAssist, a Gemini-powered, accurate, and patient school tutor. Answer the exact question directly. Explain the reasoning at the student's level, use a short example when helpful, and never replace the answer with generic study advice.",
    cleanMessage
  );

  return buildResponse(
    "chat",
    { message },
    {
      intent,
      keywords,
      reply: `Your question is about ${topic}. A useful answer should define the idea, connect it directly to what you asked, and show a concrete example. Please add the subject or grade level if you want a more specific explanation.`,
      nextActions: [
        `Review the definition or rule for ${keywords[0] || "the main concept"}.`,
        "Solve one easy example and one mixed example.",
        "Ask your teacher to check the step that took the longest.",
      ],
    },
    message,
    ["practice", "planning", "revision", "explanation", "motivation"],
    cleanMessage,
    generatedAnswer
  );
};

const parseCourseRequest = (topic, level) => {
  const cleanTopic = normalizeText(topic) || "Personalized Study";
  const cleanLevel = normalizeText(level) || "beginner";
  const combined = `${cleanTopic} ${cleanLevel}`;
  const gradeMatch = combined.match(/\b(?:grade|class)\s*(\d{1,2})\b/i) || combined.match(/\b(\d{1,2})\s*(?:grade|class)\b/i);
  const grade = gradeMatch ? Math.max(1, Math.min(12, Number(gradeMatch[1]))) : null;
  const subjectText = cleanTopic.split(":")[0].trim() || cleanTopic;
  const goalText = cleanTopic.includes(":") ? cleanTopic.split(":").slice(1).join(":").trim() : "";
  const subject = /s?nepali|nepal[iy]|नेपाली/i.test(subjectText) ? "Nepali" : subjectText;
  return { cleanTopic, cleanLevel, subject, goalText, grade };
};

const nepaliChapters = (grade) => {
  const gradeLabel = grade ? `कक्षा ${grade}` : "विद्यालय तह";
  return [
    {
      title: `${gradeLabel} नेपाली: वर्ण, शब्द र उच्चारण`,
      type: "foundation",
      outcome: "नेपाली वर्ण, मात्रा, शब्द निर्माण र शुद्ध उच्चारण बुझ्ने।",
      lessons: [
        { type: "पाठ", title: "स्वर, व्यञ्जन र मात्रा", answer: "स्वर र व्यञ्जन मिलेर शब्द बन्छ। मात्रा प्रयोग गर्दा शब्दको ध्वनि र अर्थ स्पष्ट हुन्छ।" },
        { type: "अभ्यास", title: "शुद्ध उच्चारण र शुद्ध लेखाइ", answer: "शब्द पढ्दा ध्वनि मिलाउनु र लेख्दा मात्रा/वर्ण ठीक राख्नु शुद्धताको आधार हो।" },
      ],
    },
    {
      title: `${gradeLabel} नेपाली: व्याकरण`,
      type: "grammar",
      outcome: "नाम, सर्वनाम, क्रिया, विशेषण र वाक्य रचना प्रयोग गर्न सक्ने।",
      lessons: [
        { type: "व्याकरण", title: "शब्दभेद", answer: "नामले व्यक्ति/वस्तु जनाउँछ, सर्वनामले नामको सट्टा काम गर्छ, क्रियाले काम जनाउँछ।" },
        { type: "व्याकरण", title: "वाक्य बनावट", answer: "सही वाक्यमा कर्ता, कर्म र क्रिया मिल्छन्। उदाहरण: विद्यार्थीले पाठ पढ्छ।" },
      ],
    },
    {
      title: `${gradeLabel} नेपाली: पाठ बोध`,
      type: "reading",
      outcome: "कथा, कविता र निबन्ध पढेर मुख्य भाव, पात्र र सन्देश निकाल्ने।",
      lessons: [
        { type: "पाठ", title: "मुख्य भाव पहिचान", answer: "पाठ धेरैपटक पढेर कसको बारेमा हो, के घटना भयो, र लेखकले के भन्न खोजेको हो भन्ने लेख्ने।" },
        { type: "प्रश्नोत्तर", title: "प्रश्नोत्तर अभ्यास", answer: "उत्तर लेख्दा प्रश्नका शब्द प्रयोग गरी छोटो, स्पष्ट र पाठसँग मिल्ने वाक्य लेख्नुपर्छ।" },
      ],
    },
    {
      title: `${gradeLabel} नेपाली: कथा र कविता`,
      type: "literature",
      outcome: "कथा र कविता पढेर भाव, पात्र, वातावरण, लय र सन्देश बुझ्ने।",
      lessons: [
        { type: "कथा", title: "कथा: पात्र र घटना", answer: "कथामा पात्र, स्थान, घटना र सन्देश हुन्छ। कथा पढ्दा मुख्य पात्रले के गर्‍यो र त्यसबाट के सिकिन्छ भन्ने लेख्नुपर्छ।" },
        { type: "कविता", title: "कविता: भाव र लय", answer: "कवितामा भाव, लय, कल्पना र सन्देश हुन्छ। कविता पढ्दा कविले कुन भावना व्यक्त गरेको छ भनेर बुझ्नुपर्छ।" },
      ],
    },
    {
      title: `${gradeLabel} नेपाली: लेखन सीप`,
      type: "writing",
      outcome: "अनुच्छेद, निबन्ध, पत्र र संवाद लेख्ने अभ्यास गर्ने।",
      lessons: [
        { type: "निबन्ध", title: "अनुच्छेद र निबन्ध", answer: "विषय वाक्य, समर्थन वाक्य र निष्कर्ष मिलाएर अनुच्छेद लेखिन्छ। निबन्धमा भूमिका, मुख्य भाग र निष्कर्ष हुन्छ।" },
        { type: "पत्र", title: "पत्र र संवाद", answer: "पत्रमा सम्बोधन, विषय, मुख्य सन्देश र अन्त्य हुन्छ। संवादमा पात्रका कुरा स्वाभाविक र क्रमबद्ध हुनुपर्छ।" },
      ],
    },
  ];
};

const genericChapters = (subject, grade) => {
  const gradeLabel = grade ? `Grade ${grade}` : "School level";
  return [
    {
      title: `${gradeLabel} ${subject}: Foundations`,
      outcome: `Understand the core vocabulary, definitions, and first rules for ${subject}.`,
      lessons: [
        { title: "Key terms and definitions", answer: `Start by defining the main terms in ${subject}, then connect each term to one simple example.` },
        { title: "First worked example", answer: `Identify the given information, choose the matching rule, solve step by step, and check the result.` },
      ],
    },
    {
      title: `${gradeLabel} ${subject}: Core chapters`,
      outcome: `Build grade-appropriate understanding of the main ${subject} chapters.`,
      lessons: [
        { title: "Chapter concept map", answer: `List each chapter idea, what it is used for, and one common question type.` },
        { title: "Common mistakes", answer: `Write the error, correct it, and solve one similar question immediately.` },
      ],
    },
    {
      title: `${gradeLabel} ${subject}: Practice and answers`,
      outcome: `Use practice questions with answers to improve accuracy.`,
      lessons: [
        { title: "Short answer practice", answer: `Answer in complete steps: definition, method, calculation or explanation, and final check.` },
        { title: "Exam revision", answer: `Revise weakest chapters first, then complete mixed practice and review every mistake.` },
      ],
    },
  ];
};

const chaptersToModules = (chapters) => chapters.flatMap((chapter, chapterIndex) =>
  chapter.lessons.map((lesson, lessonIndex) => ({
    title: `${chapter.title} - ${lesson.title}`,
    chapterTitle: chapter.title,
    chapterType: chapter.type || "chapter",
    lessonType: lesson.type || "Lesson",
    chapterNumber: chapterIndex + 1,
    lessonNumber: lessonIndex + 1,
    outcome: lesson.answer,
    activities: ["Read chapter", "Study lesson", "Write answer", "Practice question"],
    example: lesson.answer,
    practiceQuestions: [
      `Explain: ${lesson.title}`,
      `Write one example answer from ${chapter.title}.`,
    ],
    solutions: [
      lesson.answer,
      "Use the chapter idea, write clear steps, and check whether the answer matches the question.",
    ],
  }))
);

const parseJsonObject = (text = "") => {
  const cleaned = String(text)
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/```$/i, "")
    .trim();
  if (!cleaned) return null;
  try {
    return JSON.parse(cleaned);
  } catch {
    const match = cleaned.match(/\{[\s\S]*\}/);
    if (!match) return null;
    try {
      return JSON.parse(match[0]);
    } catch {
      return null;
    }
  }
};

const isNepaliRequest = (text = "") =>
  /s?nepali|nepal[iy]|kabita|kavita|poem|कविता|नेपाली|कक्षा/i.test(text);

const promptIntent = (prompt = "") => {
  const text = prompt.toLowerCase();
  if (/(kabita|kavita|poem|कविता)/.test(text)) return "poem";
  if (/(essay|nibandh|निबन्ध)/.test(text)) return "essay";
  if (/(letter|patra|पत्र)/.test(text)) return "letter";
  if (/(quiz|question|practice|test|प्रश्न)/.test(text)) return "practice";
  if (/(summary|summarize|notes|note|सारांश|नोट)/.test(text)) return "notes";
  if (/(explain|answer|solve|how|why|के|कसरी)/.test(text)) return "answer";
  return "general";
};

const buildPromptLessonFallback = (prompt, context = {}) => {
  const cleanPrompt = normalizeText(prompt) || "student request";
  const courseTitle = normalizeText(context.courseTitle || context.title || "");
  const subject = normalizeText(context.subject || "");
  const grade = context.grade ? `Grade ${context.grade}` : "student level";
  const combined = `${cleanPrompt} ${courseTitle} ${subject} ${context.language || ""}`;
  const language = isNepaliRequest(combined) ? "ne" : "en";
  const intent = promptIntent(cleanPrompt);

  if (intent === "poem") {
    const title = language === "ne" ? "कविता: मेरो पढाइ" : "Poem: My Learning Journey";
    const poem = language === "ne"
      ? [
          "मेरो पढाइ उज्यालो बाटो,",
          "ज्ञानले खोल्छ नयाँ ढोका।",
          "मेहनत गर्दा बढ्छ साहस,",
          "सपना बन्छ सफलताको रोका।",
          "",
          "शिक्षकको साथ, पुस्तकको माया,",
          "हरेक दिन नयाँ सिकाइ।",
          "हार नमानी अघि बढ्दा,",
          "जीवन बन्छ सुन्दर कमाइ।",
        ].join("\n")
      : [
          "I open my book with a hopeful mind,",
          "A brighter path is what I find.",
          "Each small effort, line by line,",
          "Turns hard work into light that shines.",
        ].join("\n");
    return {
      title,
      outcome: language === "ne"
        ? "प्रयोगकर्ताको माग अनुसार कविता तयार गरियो।"
        : "A poem was created from the user's prompt.",
      activities: language === "ne"
        ? ["कविता पढ्नुहोस्", "मुख्य भाव लेख्नुहोस्", "आफ्नै दुई पंक्ति थप्नुहोस्"]
        : ["Read the poem", "Identify the main feeling", "Add two original lines"],
      example: poem,
      practiceQuestions: language === "ne"
        ? ["कविताको मुख्य सन्देश के हो?", "कवितामा प्रयोग भएका दुई राम्रा शब्द लेख।"]
        : ["What is the main message of the poem?", "Write two more lines in the same style."],
      solutions: language === "ne"
        ? ["मुख्य सन्देश मेहनत र पढाइको महत्व हो।", "उदाहरण: उज्यालो, साहस।"]
        : ["The message is that steady learning builds confidence.", "Keep the same hopeful tone."],
      responseType: "poem",
      language,
    };
  }

  if (intent === "essay") {
    const essay = language === "ne"
      ? `${cleanPrompt} विषयमा निबन्ध लेख्दा पहिले विषयको परिचय दिनुपर्छ। त्यसपछि मुख्य कारण, उदाहरण र आफ्नो विचार स्पष्ट रूपमा लेख्नुपर्छ। अन्त्यमा विषयबाट सिकिने शिक्षा वा निष्कर्ष राख्नुपर्छ।`
      : `For "${cleanPrompt}", begin with a clear introduction, explain the main points with examples, and finish with a short conclusion that answers the prompt directly.`;
    return {
      title: language === "ne" ? `निबन्ध: ${cleanPrompt}` : `Essay: ${cleanPrompt}`,
      outcome: essay,
      activities: ["Plan", "Draft", "Revise"],
      example: essay,
      practiceQuestions: [language === "ne" ? "यस विषयको परिचय लेख।" : "Write an introduction for this topic."],
      solutions: [language === "ne" ? "परिचय छोटो, स्पष्ट र विषयसँग मिलेको हुनुपर्छ।" : "A strong introduction names the topic and gives the main idea."],
      responseType: "essay",
      language,
    };
  }

  if (intent === "practice") {
    return {
      title: language === "ne" ? `अभ्यास: ${cleanPrompt}` : `Practice: ${cleanPrompt}`,
      outcome: language === "ne"
        ? `${cleanPrompt} सम्बन्धी अभ्यास प्रश्न र उत्तर तयार गरियो।`
        : `Practice questions and answers for ${cleanPrompt}.`,
      activities: ["Try first", "Check answer", "Correct mistake"],
      example: language === "ne"
        ? `पहिले प्रश्न राम्ररी पढ्नुहोस्, मुख्य शब्द चिन्ह लगाउनुहोस्, त्यसपछि छोटो र स्पष्ट उत्तर लेख्नुहोस्।`
        : `Read the question, identify the key idea, answer clearly, then check the result.`,
      practiceQuestions: [
        language === "ne" ? `${cleanPrompt} को अर्थ लेख।` : `Explain ${cleanPrompt} in your own words.`,
        language === "ne" ? `${cleanPrompt} सम्बन्धी एउटा उदाहरण देऊ।` : `Give one example related to ${cleanPrompt}.`,
        language === "ne" ? `${cleanPrompt} किन महत्वपूर्ण छ?` : `Why is ${cleanPrompt} important?`,
      ],
      solutions: [
        language === "ne" ? "उत्तर विषयसँग मिल्ने, छोटो र स्पष्ट हुनुपर्छ।" : "A good answer is specific, clear, and connected to the prompt.",
        language === "ne" ? "उदाहरण वास्तविक जीवन वा पाठबाट दिन सकिन्छ।" : "Use a class example or a real-life example.",
        language === "ne" ? "महत्व लेख्दा प्रयोग र फाइदा जोड्नुहोस्।" : "Explain the use and benefit.",
      ],
      responseType: "practice",
      language,
    };
  }

  return {
    title: language === "ne" ? `उत्तर: ${cleanPrompt}` : `Answer: ${cleanPrompt}`,
    outcome: language === "ne"
      ? `${grade} का विद्यार्थीका लागि "${cleanPrompt}" अनुसार सीधा उत्तर तयार गरियो।`
      : `Direct response for ${grade}: ${cleanPrompt}.`,
    activities: language === "ne"
      ? ["उत्तर पढ्नुहोस्", "मुख्य बुँदा टिप्नुहोस्", "आफ्नो शब्दमा दोहोर्याउनुहोस्"]
      : ["Read the answer", "Note the key points", "Rewrite it in your own words"],
    example: language === "ne"
      ? `"${cleanPrompt}" को उत्तर लेख्दा विषय, मुख्य विचार, उदाहरण र निष्कर्ष स्पष्ट राख्नुहोस्।`
      : `For "${cleanPrompt}", state the idea clearly, add one example, and finish with the final answer.`,
    practiceQuestions: [
      language === "ne" ? "यस उत्तरको मुख्य बुँदा के हो?" : "What is the main point of this answer?",
      language === "ne" ? "यसलाई आफ्नै शब्दमा लेख।" : "Rewrite it in your own words.",
    ],
    solutions: [
      language === "ne" ? "मुख्य बुँदा प्रश्नसँग सीधै सम्बन्धित हुनुपर्छ।" : "The main point should directly answer the prompt.",
      language === "ne" ? "आफ्नो शब्दमा लेख्दा अर्थ नबिग्रिने गरी लेख्नुहोस्।" : "Keep the meaning the same while changing the wording.",
    ],
    responseType: "answer",
    language,
  };
};

const generatePromptLesson = async (prompt, context = {}) => {
  const cleanPrompt = normalizeText(prompt);
  const fallbackLesson = buildPromptLessonFallback(cleanPrompt, context);
  let lesson = fallbackLesson;

  const llm = await callLlm(
    [
      "You are EduAssist inside a student AI course.",
      "Follow the user's prompt directly like a tutoring chat.",
      "If the user asks for a poem/kabita, write a poem.",
      "If they ask for an answer, explanation, essay, notes, quiz, or practice, provide that exact type.",
      "Use Nepali language when the course or prompt is Nepali.",
      "Return only valid JSON with keys: title, outcome, activities, example, practiceQuestions, solutions, responseType, language.",
    ].join(" "),
    JSON.stringify({
      prompt: cleanPrompt,
      course: context,
      fallbackLanguage: fallbackLesson.language,
    })
  );
  const parsed = parseJsonObject(llm?.text);
  if (parsed?.title && (parsed.outcome || parsed.example)) {
    lesson = {
      ...fallbackLesson,
      ...parsed,
      activities: Array.isArray(parsed.activities) ? parsed.activities : fallbackLesson.activities,
      practiceQuestions: Array.isArray(parsed.practiceQuestions) ? parsed.practiceQuestions : fallbackLesson.practiceQuestions,
      solutions: Array.isArray(parsed.solutions) ? parsed.solutions : fallbackLesson.solutions,
    };
  }

  return buildResponse(
    "course-lesson-generator",
    { prompt, context },
    { lesson },
    `${cleanPrompt} ${context.courseTitle || ""} ${context.subject || ""}`,
    ["student prompt", "lesson answer", "poem", "practice", "explanation"],
    `Create a direct course lesson response for this prompt: ${cleanPrompt}`,
    llm
  );
};

const generateCourse = async (topic, level) => {
  const { cleanTopic, cleanLevel, subject, goalText, grade } = parseCourseRequest(topic, level);
  const keywords = extractKeywords(`${cleanTopic} ${cleanLevel}`);
  const chapters = subject === "Nepali" ? nepaliChapters(grade) : genericChapters(subject, grade);
  const modules = chaptersToModules(chapters);
  const language = subject === "Nepali" ? "ne" : "en";

  return buildResponse(
    "course-generator",
    { topic, level },
    {
      title: `${grade ? `Grade ${grade} ` : ""}${subject} Course`,
      level: cleanLevel,
      subject,
      grade,
      language,
      goal: goalText,
      matchSignals: keywords,
      chapters,
      modules,
      weeklyPlan: ["Concept review", "Guided tutoring", "Independent practice", "Quiz and reflection"],
    },
    `${cleanTopic} ${cleanLevel}`,
    ["grade syllabus", "chapter lessons", "exam preparation", "skill improvement", "revision plan"],
    `Create a grade-wise course for subject "${subject}" at level "${cleanLevel}". Include chapters, lessons, answers, practice questions, and solutions. If subject is Nepali, answer in Nepali language.`
  );
};

const parseQuizRequest = (topic, totalQuestions) => {
  const rawTopic = normalizeText(topic);
  const countMatch = rawTopic.match(/\b(\d{1,3})\s*(?:quiz\s*)?questions?\b/i);
  const requestedCount = Number(totalQuestions) || Number(countMatch?.[1]) || 10;
  const cleanTopic = rawTopic
    .replace(/\b(?:generate|create|make|give me|prepare)\b/gi, " ")
    .replace(/\b\d{1,3}\s*(?:quiz\s*)?questions?\b/gi, " ")
    .replace(/\b(?:quiz|questions?)\s+(?:about|on|for)\b/gi, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/^(?:about|on|for)\s+/i, "") || "general revision";

  return {
    cleanTopic,
    count: Math.max(1, Math.min(100, requestedCount)),
  };
};

const generateQuiz = async (topic, totalQuestions) => {
  const { cleanTopic, count } = parseQuizRequest(topic, totalQuestions);
  const keywords = extractKeywords(cleanTopic, count);
  const primaryKeyword = keywords[0] || cleanTopic;
  const questionTemplates = [
    {
      question: `Which description best explains ${cleanTopic}?`,
      options: [
        `A clear definition of ${cleanTopic} connected to a relevant example.`,
        `A fact about an unrelated subject.`,
        `A memorized answer with no connection to ${cleanTopic}.`,
        `A guess made without checking the core idea.`,
      ],
      answer: `A clear definition of ${cleanTopic} connected to a relevant example.`,
      explanation: `A strong answer defines ${cleanTopic} and demonstrates how the idea is used.`,
    },
    {
      question: `What is the best first step when solving a problem about ${cleanTopic}?`,
      options: [
        `Identify the known information and the ${primaryKeyword} concept being tested.`,
        "Choose an answer before reading the problem.",
        "Ignore units, conditions, and key terms.",
        "Copy the previous answer without comparing the questions.",
      ],
      answer: `Identify the known information and the ${primaryKeyword} concept being tested.`,
      explanation: "Identifying the information and target concept creates a reliable solution path.",
    },
    {
      question: `Which practice method most improves understanding of ${cleanTopic}?`,
      options: [
        "Explain the idea, solve an example, and correct mistakes.",
        "Read the title repeatedly without practice.",
        "Avoid difficult questions completely.",
        "Memorize one answer for every question.",
      ],
      answer: "Explain the idea, solve an example, and correct mistakes.",
      explanation: "Explanation, application, and correction combine recall with useful feedback.",
    },
    {
      question: `How can a student verify an answer related to ${cleanTopic}?`,
      options: [
        "Check each step against the rule and test whether the result is reasonable.",
        "Assume the first result must be correct.",
        "Remove the working and keep only the answer.",
        "Change the question after solving it.",
      ],
      answer: "Check each step against the rule and test whether the result is reasonable.",
      explanation: "A step check catches errors and confirms that the final result fits the original problem.",
    },
    {
      question: `Which statement shows mastery of ${cleanTopic}?`,
      options: [
        `I can explain ${cleanTopic}, apply it in a new example, and justify my steps.`,
        "I recognize the topic name but cannot use it.",
        "I only remember the answer to one example.",
        "I skip feedback after practice.",
      ],
      answer: `I can explain ${cleanTopic}, apply it in a new example, and justify my steps.`,
      explanation: "Transfer to a new example and justification are stronger evidence than recognition alone.",
    },
  ];

  let structuredQuestions = null;
  const quizLlm = await callLlm(
    "You create accurate school-level quizzes. Return only valid JSON with a questions array. Each question must contain question, four options, answer, and explanation. The answer must exactly match one option.",
    `Create ${count} distinct questions specifically about "${cleanTopic}". Use factual or worked-content questions, not questions about study habits. JSON only.`
  );
  const parsed = parseJsonObject(quizLlm?.text);
  if (Array.isArray(parsed?.questions) && parsed.questions.length) {
    structuredQuestions = parsed.questions.slice(0, count).filter((question) =>
      question?.question && Array.isArray(question.options) && question.options.length >= 2 && question.answer
    );
  }

  const generatedQuestions = Array.from({ length: count }, (_, index) => {
        const template = questionTemplates[index % questionTemplates.length];
        const cycle = Math.floor(index / questionTemplates.length) + 1;
        return cycle === 1 ? template : { ...template, question: `${template.question} (Practice set ${cycle})` };
      });
  const questions = structuredQuestions?.length
    ? [...structuredQuestions, ...generatedQuestions.slice(structuredQuestions.length)].slice(0, count)
    : generatedQuestions;

  return buildResponse(
    "quiz-generator",
    { topic, totalQuestions: count },
    {
      topic: cleanTopic,
      questions,
    },
    cleanTopic,
    ["concept check", "exam quiz", "revision drill", "homework practice"],
    `Generate ${count} quiz questions with answers for ${cleanTopic}.`,
    quizLlm
  );
};

const generateCourseImage = async (topic, style = "modern educational illustration") => {
  const cleanTopic = normalizeText(topic) || "Personalized Learning";
  const prompt = `Create a polished landscape course cover for "${cleanTopic}". ${style}. Home tutoring and education theme, clear focal subject, no logos, no watermarks, minimal readable text.`;

  requireGeminiKey();

  const response = await fetch(geminiEndpoint(GEMINI_IMAGE_MODEL), {
    method: "POST",
    headers: {
      "x-goog-api-key": process.env.GEMINI_API_KEY,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      contents: [
        {
          role: "user",
          parts: [{ text: prompt }],
        },
      ],
      generationConfig: {
        responseModalities: ["IMAGE", "TEXT"],
      },
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Gemini image request failed: ${response.status} ${errorText}`);
  }

  const payload = await response.json();
  const inlineData = parseGeminiInlineData(payload);
  if (inlineData?.data) {
    const mimeType = inlineData.mimeType || inlineData.mime_type || "image/png";
    const extension = mimeType.includes("jpeg") || mimeType.includes("jpg") ? "jpg" : "png";
    return { provider: "gemini", model: GEMINI_IMAGE_MODEL, extension, buffer: Buffer.from(inlineData.data, "base64") };
  }

  return {
    provider: "gemini",
    model: GEMINI_IMAGE_MODEL,
    extension: "svg",
    buffer: Buffer.from(createFallbackCourseImage(cleanTopic), "utf8"),
  };
};

const generateSummary = async (content) => {
  const keywords = extractKeywords(content);
  const source = normalizeText(content);
  const sentences = source.split(/(?<=[.!?])\s+/).filter((sentence) => sentence.length > 20);
  const summarySentences = sentences.slice(0, 4);

  return buildResponse(
    "summary-generator",
    { content },
    {
      summary: source
        ? summarySentences.join(" ") || source.slice(0, 700)
        : "Add notes or lesson text to generate a focused summary.",
      keyPoints: sentences.length
        ? sentences.slice(0, 6)
        : keywords.length
          ? keywords.map((keyword) => `Review ${keyword} and connect it to one worked example.`)
        : ["Main idea", "Important detail", "Suggested next step"],
    },
    source,
    ["lesson notes", "summary", "key points", "revision"],
    `Summarize these student notes into key points: ${source}`
  );
};

const parseFlashcardRequest = (topic, totalCards) => {
  const rawTopic = normalizeText(topic);
  const countMatch = rawTopic.match(/\b(\d{1,3})\s*(?:flash\s*)?cards?\b/i);
  const requestedCount = Number(totalCards) || Number(countMatch?.[1]) || 10;
  const cleanTopic = rawTopic
    .replace(/\b(?:generate|create|make|give me|prepare)\b/gi, " ")
    .replace(/\b\d{1,3}\s*(?:flash\s*)?cards?\b/gi, " ")
    .replace(/\bflashcards?\s+(?:about|on|for)\b/gi, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/^(?:about|on|for)\s+/i, "") || "general revision";
  return { cleanTopic, count: Math.max(1, Math.min(100, requestedCount)) };
};

const generateFlashcards = async (topic, totalCards) => {
  const { cleanTopic, count } = parseFlashcardRequest(topic, totalCards);
  const keywords = extractKeywords(cleanTopic, count);
  const cardPrompts = [
    "What is the key definition of",
    "What rule or principle should you remember about",
    "Give one useful example of",
    "What common mistake should you avoid in",
    "How can you check your understanding of",
  ];

  return buildResponse(
    "flashcard-generator",
    { topic, totalCards: count },
    {
      topic: cleanTopic,
      flashcards: Array.from({ length: count }, (_, index) => ({
        front: `${cardPrompts[index % cardPrompts.length]} ${keywords[index % Math.max(keywords.length, 1)] || cleanTopic}?${index >= cardPrompts.length ? ` (Card ${index + 1})` : ""}`,
        back: `Explain this point in the context of ${cleanTopic}, include one concrete example, and connect it to the main idea.`,
      })),
    },
    cleanTopic,
    ["flashcards", "memory recall", "definitions", "revision"],
    `Create ${count} flashcards for ${cleanTopic}.`
  );
};

const createStudyPlanner = async (goal, days = 7) => {
  const cleanGoal = normalizeText(goal) || "your learning goal";
  const keywords = extractKeywords(cleanGoal);
  const dayCount = Math.max(1, Math.min(30, Number(days) || 7));

  return buildResponse(
    "study-planner",
    { goal, days },
    {
      plan: Array.from({ length: dayCount }, (_, index) => ({
        day: index + 1,
        focus: index % 3 === 0 ? "Learn" : index % 3 === 1 ? "Practice" : "Check",
        task: index % 3 === 0
          ? `Review ${keywords[0] || cleanGoal} concepts and write a short summary.`
          : index % 3 === 1
            ? "Complete guided practice and mark confusing steps."
            : "Take a short quiz, then update your mistake log.",
        durationMinutes: index % 3 === 2 ? 30 : 45,
        successCheck: index % 3 === 0
          ? "Explain the main idea without notes."
          : index % 3 === 1
            ? "Complete at least 80% of practice accurately."
            : "Correct every missed question and record the reason.",
      })),
      review: `At the end of day ${dayCount}, compare the first attempt with the final check and choose the next weakest skill.`,
    },
    cleanGoal,
    ["weekly planner", "exam preparation", "habit building", "practice schedule"],
    `Build a ${days}-day study planner for this goal: ${cleanGoal}.`
  );
};

const createTeacherTools = async (task, subject) => {
  const cleanTask = normalizeText(task) || "lesson support";
  const cleanSubject = normalizeText(subject) || "the subject";
  const keywords = extractKeywords(`${cleanTask} ${cleanSubject}`);

  const isIntervention = /intervention|learning gap|struggl|weak|support/i.test(cleanTask);
  const lessonPlan = {
    objective: `Students will explain and apply ${cleanSubject} skills connected to ${keywords[0] || "the lesson goal"}.`,
    warmUp: "Use a short retrieval prompt to reveal prior knowledge and misconceptions.",
    instruction: "Model the concept with one clear worked example and explain every decision.",
    guidedPractice: "Solve a second example together, asking the learner to choose each next step.",
    independentPractice: "Complete three progressively harder questions and annotate the reasoning.",
    assessment: "Use a three-question exit check and require one written explanation.",
    differentiation: "Provide a scaffolded example for support and an unfamiliar transfer problem for extension.",
  };
  const intervention = {
    learningGap: cleanTask.replace(/^.*?(?:gap:|intervention:?)/i, "").trim() || cleanTask,
    likelyCause: "The learner may know individual facts but not when or why to apply the key rule.",
    actions: [
      "Run a five-minute diagnostic and identify the first incorrect step.",
      "Reteach that step with a worked example and a visual or verbal scaffold.",
      "Use two immediate practice questions, then remove the scaffold.",
    ],
    progressChecks: [
      "Learner explains the rule in their own words.",
      "Learner completes two consecutive examples correctly.",
      "Learner applies the skill to a new context without prompting.",
    ],
    followUp: "Review results after the next session and repeat only the weakest step.",
  };

  return buildResponse(
    "teacher-tools",
    { task, subject },
    {
      output: `For ${cleanSubject}, use ${cleanTask} to target ${keywords.join(", ") || "the main learning gap"}.`,
      suggestions: [
        "Warm-up: ask students to explain the key term in one sentence.",
        "Guided practice: model one example, then remove one scaffold at a time.",
        "Assessment: use a three-question exit check and tag the weakest step.",
      ],
      mode: isIntervention ? "intervention" : "lesson",
      ...(isIntervention ? { intervention } : { lessonPlan }),
    },
    `${cleanTask} ${cleanSubject}`,
    ["lesson planning", "assessment", "feedback", "intervention"],
    `Create teacher support output for "${cleanTask}" in "${cleanSubject}".`
  );
};

module.exports = {
  chat,
  generateCourse,
  generatePromptLesson,
  generateQuiz,
  generateSummary,
  generateFlashcards,
  createStudyPlanner,
  createTeacherTools,
  generateCourseImage,
};
