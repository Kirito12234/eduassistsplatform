import {
  BarChart3,
  BrainCircuit,
  BookOpen,
  CalendarRange,
  ClipboardCheck,
  FileText,
  GraduationCap,
  LayoutDashboard,
  MessageSquareText,
  Settings2,
  ShieldCheck,
  Sparkles,
  UsersRound,
} from 'lucide-react'

export const roleOptions = [
  {
    id: 'student',
    label: 'Student',
  },
  {
    id: 'teacher',
    label: 'Teacher',
  },
  {
    id: 'admin',
    label: 'Admin',
  },
]

export const roleSidebarContent = {
  student: {
    label: 'Student workspace',
    subtitle: 'Academic planner',
    summaryLabel: 'Focus streak',
    summaryValue: '14 days',
    summaryCopy: 'Stay aligned with tutoring goals, assignments, and the next live session.',
    items: [
      {
        path: '/student-dashboard',
        label: 'Student Hub',
        description: 'Daily learning pulse',
        icon: LayoutDashboard,
      },
      {
        path: '/student-dashboard/my-courses',
        label: 'My Courses',
        description: 'Progress and milestones',
        icon: GraduationCap,
      },
      {
        path: '/student-dashboard/analytics',
        label: 'Study Analytics',
        description: 'Habits and readiness',
        icon: CalendarRange,
      },
      {
        path: '/student-dashboard/profile-settings',
        label: 'Settings',
        description: 'Profile, photo, password',
        icon: Settings2,
      },
    ],
    quickLinks: [
      {
        label: 'Ask a tutor',
        icon: MessageSquareText,
        path: '/student-dashboard/find-teachers',
      },
      {
        label: 'Review notes',
        icon: FileText,
        path: '/student-dashboard/flashcards-summaries',
      },
    ],
  },
  teacher: {
    label: 'Teacher workspace',
    subtitle: 'Instruction cockpit',
    summaryLabel: 'Weekly sessions',
    summaryValue: '18 booked',
    summaryCopy: 'Monitor student readiness, upcoming lessons, and instructional notes in one place.',
    items: [
      {
        path: '/dashboard',
        label: 'Teaching Overview',
        description: 'Live performance signals',
        icon: LayoutDashboard,
      },
      {
        path: '/dashboard/students',
        label: 'Learner Progress',
        description: 'Skills and intervention cues',
        icon: UsersRound,
      },
      {
        path: '/dashboard/schedule',
        label: 'Session Planner',
        description: 'Agenda and timing blocks',
        icon: ClipboardCheck,
      },
      {
        path: '/dashboard/courses',
        label: 'Courses',
        description: 'Publish and notify',
        icon: BookOpen,
      },
      {
        path: '/dashboard/ai-studio',
        label: 'AI Teaching Studio',
        description: 'Plans, quizzes, interventions',
        icon: BrainCircuit,
      },
      {
        path: '/dashboard/settings',
        label: 'Settings',
        description: 'Profile, photo, password',
        icon: Settings2,
      },
    ],
    quickLinks: [
      {
        label: 'Lesson library',
        icon: BookOpen,
        path: '/dashboard/courses',
      },
      {
        label: 'Tutor notes',
        icon: FileText,
        path: '/dashboard/ai-studio',
      },
    ],
  },
  admin: {
    label: 'Admin workspace',
    subtitle: 'SaaS operations desk',
    summaryLabel: 'Platform retention',
    summaryValue: '92%',
    summaryCopy: 'Coordinate tutors, families, and academic operations with an executive view of the platform.',
    items: [
      {
        path: '/dashboard',
        label: 'Platform Overview',
        description: 'Business and delivery health',
        icon: LayoutDashboard,
      },
      {
        path: '/dashboard/students',
        label: 'Student Operations',
        description: 'Rosters and outcome tracking',
        icon: BarChart3,
      },
      {
        path: '/dashboard/schedule',
        label: 'Schedule Control',
        description: 'Capacity and confirmations',
        icon: ShieldCheck,
      },
      {
        path: '/dashboard/courses',
        label: 'Courses',
        description: 'Publish and notify',
        icon: BookOpen,
      },
      {
        path: '/dashboard/settings',
        label: 'Settings',
        description: 'Profile, photo, password',
        icon: Settings2,
      },
    ],
    quickLinks: [
      {
        label: 'Governance notes',
        icon: FileText,
        path: '/dashboard/students',
      },
      {
        label: 'Product roadmap',
        icon: Sparkles,
        path: '/dashboard/courses',
      },
    ],
  },
}
