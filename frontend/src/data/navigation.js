import { BookOpen, BrainCircuit, CalendarRange, LayoutDashboard, Settings2, UsersRound } from 'lucide-react'

export const navigationItems = [
  {
    path: '/dashboard',
    label: 'Overview',
    navDescription: 'Daily pulse and platform health.',
    eyebrow: 'Academic command center',
    title: 'A polished EdTech workspace for tutoring operations',
    description:
      'Track platform momentum, session delivery, and stakeholder communication through a modern academic dashboard designed for a SaaS product surface.',
    icon: LayoutDashboard,
  },
  {
    path: '/dashboard/students',
    label: 'Students',
    navDescription: 'Milestones and learning progress.',
    eyebrow: 'Learner success',
    title: 'Monitor readiness, subject growth, and next academic moves',
    description:
      'Student views stay distinct from operations so progress insights, family updates, and intervention planning can evolve without overloading the home dashboard.',
    icon: UsersRound,
  },
  {
    path: '/dashboard/schedule',
    label: 'Schedule',
    navDescription: 'Upcoming sessions and timing.',
    eyebrow: 'Session planning',
    title: 'Keep the tutoring calendar clear, responsive, and dependable',
    description:
      'The schedule route is prepared for confirmations, availability checks, and teaching agendas while remaining completely frontend-only today.',
    icon: CalendarRange,
  },
  {
    path: '/dashboard/courses',
    label: 'Courses',
    navDescription: 'Create and publish classes.',
    eyebrow: 'Course publishing',
    title: 'Create courses and notify students instantly',
    description:
      'Teacher courses are stored in MongoDB and trigger student notifications when published.',
    icon: BookOpen,
  },
  {
    path: '/dashboard/ai-studio',
    label: 'AI Studio',
    navDescription: 'Generate teaching resources.',
    eyebrow: 'AI teaching workspace',
    title: 'Create lessons, quizzes, interventions, and study plans',
    description:
      'Use Gemini-powered teaching support, then save reviewed outputs directly into a course.',
    icon: BrainCircuit,
  },
  {
    path: '/dashboard/settings',
    label: 'Settings',
    navDescription: 'Profile, photo, and security.',
    eyebrow: 'Account settings',
    title: 'Manage profile, password, authentication, and photo',
    description:
      'Update the account and role profile that appear across student and teacher dashboards.',
    icon: Settings2,
  },
]
