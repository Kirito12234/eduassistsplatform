import {
  BarChart3,
  Bell,
  Bot,
  CalendarDays,
  CreditCard,
  FileText,
  GraduationCap,
  LayoutDashboard,
  Settings2,
  Sparkles,
  Star,
  Upload,
  UsersRound,
  BookOpenCheck,
  ClipboardCheck,
} from 'lucide-react'

export const studentDashboardNavigation = [
  {
    key: 'overview',
    label: 'Overview',
    path: '/student-dashboard',
    icon: LayoutDashboard,
    description: 'Daily learning pulse',
    eyebrow: 'Student home',
    title: 'Keep your learning plan, bookings, and study tools in one focused workspace',
    detail:
      'This dashboard is designed for a learner journey, with study tools, course discovery, AI support, and personal progress tracking rather than teacher operations.',
  },
  {
    key: 'find-courses',
    label: 'Find Courses',
    path: '/student-dashboard/find-courses',
    icon: GraduationCap,
    description: 'Explore new subjects',
    eyebrow: 'Course discovery',
    title: 'Search new academic paths that match your learning goals',
    detail:
      'Browse mock recommendations, compare formats, and shortlist new courses without leaving the student workspace.',
  },
  {
    key: 'find-teachers',
    label: 'Find Teachers',
    path: '/student-dashboard/find-teachers',
    icon: UsersRound,
    description: 'Match with tutors',
    eyebrow: 'Tutor discovery',
    title: 'Review teacher profiles with student-first context',
    detail:
      'See tutor strengths, teaching style, and match notes in a learner-friendly format distinct from the teacher dashboard.',
  },
  {
    key: 'my-courses',
    label: 'My Courses',
    path: '/student-dashboard/my-courses',
    icon: BookOpenCheck,
    description: 'Track active study',
    eyebrow: 'Course progress',
    title: 'Follow your active courses, milestones, and next modules',
    detail:
      'A student view should emphasize completion, readiness, and next learning steps rather than roster management.',
  },
  {
    key: 'my-bookings',
    label: 'My Bookings',
    path: '/student-dashboard/my-bookings',
    icon: CalendarDays,
    description: 'Upcoming sessions',
    eyebrow: 'Bookings',
    title: 'Stay on top of tutoring sessions, times, and session goals',
    detail:
      'Bookings are shown from the student perspective, highlighting tutor support, subject goals, and study readiness.',
  },
  {
    key: 'ai-assistant',
    label: 'AI Assistant',
    path: '/student-dashboard/ai-assistant',
    icon: Bot,
    description: 'Study support',
    eyebrow: 'AI helper',
    title: 'Use guided prompts for revision, planning, and confidence building',
    detail:
      'The AI assistant section is framed around learner questions and study support instead of team coordination.',
  },
  {
    key: 'ai-course-generator',
    label: 'AI Course Generator',
    path: '/student-dashboard/ai-course-generator',
    icon: Sparkles,
    description: 'Build a study plan',
    eyebrow: 'Course planner',
    title: 'Generate personalized study roadmaps from your interests and targets',
    detail:
      'Generate personalized study paths, save preferences, and return to plans stored in your learner account.',
  },
  {
    key: 'upload-materials',
    label: 'Upload Materials',
    path: '/student-dashboard/upload-materials',
    icon: Upload,
    description: 'Notes and files',
    eyebrow: 'Study materials',
    title: 'Keep your notes, worksheets, and revisions ready for every session',
    detail:
      'Upload tracking stays simple and student-owned, with mock material categories and status visibility.',
  },
  {
    key: 'quizzes',
    label: 'Quizzes',
    path: '/student-dashboard/quizzes',
    icon: ClipboardCheck,
    description: 'Practice checks',
    eyebrow: 'Practice mode',
    title: 'Take quick quizzes and see which topics still need attention',
    detail:
      'Quiz surfaces prioritize confidence, score trends, and next topics instead of reporting workflows.',
  },
  {
    key: 'flashcards-summaries',
    label: 'Flashcards & Summaries',
    path: '/student-dashboard/flashcards-summaries',
    icon: FileText,
    description: 'Quick revision tools',
    eyebrow: 'Revision tools',
    title: 'Review summaries and flashcards built for fast study sessions',
    detail:
      'This section keeps revision material lightweight and learner-centered so study habits feel easy to maintain.',
  },
  {
    key: 'analytics',
    label: 'Analytics',
    path: '/student-dashboard/analytics',
    icon: BarChart3,
    description: 'Study trends',
    eyebrow: 'Learning analytics',
    title: 'Understand your study rhythm, quiz outcomes, and course progress',
    detail:
      'Student analytics focus on habit signals and readiness rather than tutor operations or business metrics.',
  },
  {
    key: 'payments',
    label: 'Payments',
    path: '/student-dashboard/payments',
    icon: CreditCard,
    description: 'Billing overview',
    eyebrow: 'Payments',
    title: 'Review plan details, invoices, and upcoming tuition charges',
    detail:
      'Payments are presented as a student-family view with plain-language billing context and no backend transactions.',
  },
  {
    key: 'reviews',
    label: 'Reviews',
    path: '/student-dashboard/reviews',
    icon: Star,
    description: 'Feedback and ratings',
    eyebrow: 'Reviews',
    title: 'Capture your experience with tutors, sessions, and course value',
    detail:
      'Reviews inside the student hub are about experience and confidence, not tutor performance management.',
  },
  {
    key: 'notifications',
    label: 'Notifications',
    path: '/student-dashboard/notifications',
    icon: Bell,
    description: 'Alerts and reminders',
    eyebrow: 'Notifications',
    title: 'Keep reminders, AI nudges, and booking changes easy to scan',
    detail:
      'Student notifications prioritize helpful timing cues and study reminders rather than operational alerts.',
  },
  {
    key: 'profile-settings',
    label: 'Profile Settings',
    path: '/student-dashboard/profile-settings',
    icon: Settings2,
    description: 'Personal preferences',
    eyebrow: 'Profile settings',
    title: 'Manage your learner profile, communication preferences, and study habits',
    detail:
      'Profile settings are framed around learner identity and study style rather than account administration.',
  },
]

export const studentProfile = {
  name: 'Mia Johnson',
  grade: 'Grade 9',
  target: 'Move from 76% to 85% in science and math this term',
  streak: '14 day streak',
  focusMode: 'Exam prep',
  tutor: 'Daniel Moore',
  nextSession: 'Today, 5:45 PM',
}

export const studentOverviewMetrics = [
  {
    id: 'streak',
    label: 'Learning streak',
    value: '14 days',
    change: 'Steady revision routine maintained across two weeks.',
  },
  {
    id: 'courses',
    label: 'Active courses',
    value: '4',
    change: 'Two core subjects and two enrichment tracks in progress.',
  },
  {
    id: 'quizzes',
    label: 'Quiz average',
    value: '86%',
    change: 'Up 5 points from last month across revision checks.',
  },
  {
    id: 'bookings',
    label: 'Upcoming bookings',
    value: '3',
    change: 'Sessions spread across physics, math, and writing practice.',
  },
]

export const studentRecommendedCourses = [
  {
    id: 'rec-course-1',
    title: 'Physics Foundations Sprint',
    subject: 'Physics',
    level: 'Grade 9',
    format: 'Online live',
    duration: '6 weeks',
    teacher: 'Daniel Moore',
    difficulty: 'Intermediate',
    match: '94% match',
    summary:
      'Build confidence in forces, motion, and free-body diagrams with structured weekly practice.',
  },
  {
    id: 'rec-course-2',
    title: 'Math Challenge Lab',
    subject: 'Mathematics',
    level: 'Grade 9-10',
    format: 'Home tuition',
    duration: '8 weeks',
    teacher: 'Riya Singh',
    difficulty: 'Intermediate',
    match: '91% match',
    summary:
      'Sharpen algebra and word-problem strategy through targeted tutoring and revision drills.',
  },
  {
    id: 'rec-course-3',
    title: 'Essay Clarity Workshop',
    subject: 'English',
    level: 'Grade 8-10',
    format: 'Online live',
    duration: '4 weeks',
    teacher: 'Aisha Khan',
    difficulty: 'Beginner friendly',
    match: '89% match',
    summary:
      'Improve writing structure, argument flow, and evidence use for school essays and tests.',
  },
  {
    id: 'rec-course-4',
    title: 'Coding Launchpad',
    subject: 'Computer Science',
    level: 'Beginner',
    format: 'Weekend batch',
    duration: '10 weeks',
    teacher: 'Noah Bennett',
    difficulty: 'Beginner',
    match: '84% match',
    summary:
      'Start project-based coding with clear beginner lessons and progress checkpoints.',
  },
]

export const studentTeacherMatches = [
  {
    id: 'teacher-match-1',
    name: 'Daniel Moore',
    specialty: 'Physics coach',
    subjects: ['Physics', 'General Science'],
    match: '96% fit',
    style: 'Visual explanations and calm pacing',
    availability: 'Mon-Sat afternoons',
    summary:
      'Strong fit for exam prep students who need concept explanation before problem solving.',
  },
  {
    id: 'teacher-match-2',
    name: 'Riya Singh',
    specialty: 'STEM mentor',
    subjects: ['Mathematics', 'Reasoning'],
    match: '93% fit',
    style: 'Structured drills and quick feedback',
    availability: 'Weekday evenings',
    summary:
      'Helpful for learners aiming to raise speed and confidence in algebra and timed work.',
  },
  {
    id: 'teacher-match-3',
    name: 'Aisha Khan',
    specialty: 'Language specialist',
    subjects: ['English', 'Essay Writing'],
    match: '88% fit',
    style: 'Supportive writing coaching',
    availability: 'Flexible online slots',
    summary:
      'Strong for learners who want cleaner written structure and better evidence selection.',
  },
  {
    id: 'teacher-match-4',
    name: 'Maya Roberts',
    specialty: 'Science revision tutor',
    subjects: ['Chemistry', 'Biology'],
    match: '83% fit',
    style: 'Memory systems and exam planning',
    availability: 'Morning and evening blocks',
    summary:
      'Useful for multi-subject revision weeks when recall and organization matter most.',
  },
]

export const studentMyCourses = [
  {
    id: 'my-course-1',
    title: 'Physics Foundations Sprint',
    progress: 72,
    nextModule: 'Forces and free-body diagrams',
    tutor: 'Daniel Moore',
    nextClass: 'Today, 5:45 PM',
    summary:
      'You are tracking well. Focus on turning diagram steps into short verbal explanations before solving.',
  },
  {
    id: 'my-course-2',
    title: 'Math Challenge Lab',
    progress: 64,
    nextModule: 'Quadratic equation drills',
    tutor: 'Riya Singh',
    nextClass: 'Tomorrow, 4:30 PM',
    summary:
      'Accuracy is improving. Next target is solving faster under timed conditions.',
  },
  {
    id: 'my-course-3',
    title: 'Essay Clarity Workshop',
    progress: 88,
    nextModule: 'Evidence and transition phrases',
    tutor: 'Aisha Khan',
    nextClass: 'Friday, 6:15 PM',
    summary:
      'Writing structure is strong. Continue improving evidence choice and sentence flow.',
  },
]

export const studentAiAssistantPrompts = [
  'Explain free-body diagrams in simple language.',
  'Create a 30-minute revision plan for tonight.',
  'Summarize my last physics lesson into flashcards.',
  'Turn quadratic equations into five practice questions.',
]

export const studentAiResponses = [
  {
    title: 'Revision nudge',
    summary:
      'Spend 15 minutes reviewing diagram labels before your physics session. This will make guided problems feel faster.',
  },
  {
    title: 'Confidence reminder',
    summary:
      'You improved your last quiz result by 8 points. Focus on repeating the explanation steps that worked well.',
  },
  {
    title: 'Next study block',
    summary:
      'After school: 20 minutes math drills, 15 minutes flashcards, then review one essay summary card.',
  },
]

export const studentAiGeneratedCourses = [
  {
    id: 'generated-1',
    title: '4-Week Physics Exam Rescue',
    pace: '3 sessions per week',
    output: 'Concept review, mixed quiz drills, tutor check-ins',
    summary:
      'Built for a learner who needs to strengthen core concepts quickly before a test.',
  },
  {
    id: 'generated-2',
    title: 'Balanced Math and Writing Plan',
    pace: '5 study blocks per week',
    output: 'Alternating algebra practice and essay refinement',
    summary:
      'Good for students balancing STEM revision with structured writing tasks.',
  },
]

export const studentFlashcards = [
  {
    id: 'flashcard-1',
    deck: 'Physics formulas',
    cards: 24,
    lastReviewed: 'Today',
    summary:
      'Force, acceleration, and unit relationships condensed into quick recall prompts.',
  },
  {
    id: 'flashcard-2',
    deck: 'Quadratic methods',
    cards: 18,
    lastReviewed: 'Yesterday',
    summary:
      'Key steps for factoring, completing the square, and choosing the fastest method.',
  },
  {
    id: 'flashcard-3',
    deck: 'Essay paragraph summaries',
    cards: 12,
    lastReviewed: '2 days ago',
    summary:
      'Topic sentence patterns, evidence placement, and transition reminders.',
  },
]

export const studentAnalytics = {
  weeklyHours: [
    { day: 'Mon', hours: 1.5 },
    { day: 'Tue', hours: 2.0 },
    { day: 'Wed', hours: 1.0 },
    { day: 'Thu', hours: 2.4 },
    { day: 'Fri', hours: 1.8 },
    { day: 'Sat', hours: 2.7 },
    { day: 'Sun', hours: 1.2 },
  ],
  subjectProgress: [
    { subject: 'Physics', progress: 76 },
    { subject: 'Mathematics', progress: 68 },
    { subject: 'English', progress: 88 },
  ],
  insights: [
    'Your highest focus sessions happen on Thursday and Saturday.',
    'Quiz accuracy is strongest when you review flashcards first.',
    'Math practice should move earlier in the week to reduce last-minute pressure.',
  ],
}

export const studentPayments = [
  {
    id: 'payment-1',
    item: 'May tutoring plan',
    amount: '$149.00',
    dueDate: '2026-05-30',
    status: 'Upcoming',
  },
  {
    id: 'payment-2',
    item: 'Physics intensive add-on',
    amount: '$39.00',
    dueDate: '2026-05-20',
    status: 'Paid',
  },
  {
    id: 'payment-3',
    item: 'Writing workshop bundle',
    amount: '$59.00',
    dueDate: '2026-04-28',
    status: 'Paid',
  },
]

export const studentReviews = [
  {
    id: 'review-1',
    target: 'Daniel Moore',
    rating: '5/5',
    title: 'Physics explanations feel clear',
    summary:
      'The tutoring sessions slow down difficult topics enough for me to understand them before practicing.',
  },
  {
    id: 'review-2',
    target: 'Riya Singh',
    rating: '4/5',
    title: 'Great for math speed drills',
    summary:
      'Timed problem practice has helped me feel less anxious during tests.',
  },
]

export const studentNotifications = [
  {
    id: 'notice-1',
    type: 'Booking update',
    title: 'English session moved to Friday',
    time: '20 min ago',
    message:
      'Your writing feedback session with Aisha Khan now starts at 6:15 PM on Friday.',
  },
  {
    id: 'notice-2',
    type: 'AI study prompt',
    title: 'Try a 15-minute physics review tonight',
    time: '1 hour ago',
    message:
      'A short concept review before class could help your free-body diagram accuracy.',
  },
  {
    id: 'notice-3',
    type: 'Quiz reminder',
    title: 'Quadratics drill waiting',
    time: 'Yesterday',
    message:
      'You have a 10-question math drill ready to keep your weekly streak active.',
  },
]

export const studentProfileSettings = {
  fullName: 'Mia Johnson',
  email: 'mia.johnson@example.com',
  grade: 'Grade 9',
  studyGoal: 'Raise science and math averages before end-of-term exams.',
  preferredStudyTime: 'Weekday evenings',
  notifications: ['Session reminders', 'AI study prompts', 'Quiz nudges'],
  interests: ['Physics', 'Math', 'Writing support'],
}
