import { BookOpenCheck, BrainCircuit, MoonStar, Sparkles, SunMedium, UsersRound } from 'lucide-react'
import { Outlet, Link, useLocation } from 'react-router-dom'

import brandMark from '../assets/brand-mark.svg'
import Button from '../components/ui/Button.jsx'
import { useWorkspace } from '../hooks/useWorkspace.js'

const authShowcase = {
  '/login': {
    eyebrow: 'Welcome back',
    title: 'Continue the academic workflow without losing momentum.',
    description:
      'Login connects to the backend API, stores a JWT locally, and unlocks protected student and teacher routes.',
    bullets: [
      'Review sessions, progress notes, and upcoming learning goals.',
      'Keep communication and academic structure visible in one place.',
      'Move between public discovery and workspace flows without visual drift.',
    ],
    metrics: [
      {
        label: 'Student-ready',
        value: 'Weekly goals',
        icon: BookOpenCheck,
      },
      {
        label: 'Teacher-ready',
        value: 'Session planning',
        icon: UsersRound,
      },
    ],
  },
  '/register': {
    eyebrow: 'Join EduAssist',
    title: 'Set up a learning account with a role-aware entry experience.',
    description:
      'Registration creates a real MongoDB user through the backend and keeps the session ready for protected API calls.',
    bullets: [
      'Start with a student or teacher role from the first step.',
      'Present account creation in a calm, premium academic layout.',
      'Prepare the frontend for later API integration without redesigning the flow.',
    ],
    metrics: [
      {
        label: 'Role aware',
        value: 'Student / Teacher',
        icon: Sparkles,
      },
      {
        label: 'Future ready',
        value: 'API connected',
        icon: BrainCircuit,
      },
    ],
  },
}

function AuthLayout() {
  const location = useLocation()
  const { theme, toggleTheme } = useWorkspace()
  const content = authShowcase[location.pathname] ?? authShowcase['/login']

  return (
    <div className="min-h-screen bg-page text-ink">
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute left-[-10%] top-[-10%] h-96 w-96 rounded-full bg-brand-300/20 blur-3xl" />
        <div className="absolute right-[-12%] top-[8%] h-[30rem] w-[30rem] rounded-full bg-accent-400/18 blur-3xl" />
        <div className="absolute bottom-[-12%] left-[30%] h-80 w-80 rounded-full bg-sky-300/14 blur-3xl" />
      </div>

      <div className="relative mx-auto grid min-h-screen max-w-[1480px] gap-6 px-4 py-4 sm:px-6 xl:grid-cols-[0.95fr_1.05fr]">
        <section className="surface-panel flex flex-col overflow-hidden p-5 sm:p-6">
          <div className="flex items-center justify-between gap-4">
            <Link to="/" className="flex items-center gap-3">
              <img src={brandMark} alt="EduAssist HomeTutor" className="h-11 w-11" />
              <div>
                <p className="font-display text-lg text-ink">EduAssist</p>
                <p className="text-xs uppercase tracking-[0.24em] text-muted">
                  HomeTutor
                </p>
              </div>
            </Link>

            <div className="flex items-center gap-3">
              <Button as={Link} to="/" variant="secondary" size="sm">
                Back home
              </Button>
              <Button
                variant="secondary"
                size="icon"
                onClick={toggleTheme}
                aria-label="Toggle color theme"
              >
                {theme === 'light' ? (
                  <MoonStar className="h-5 w-5" />
                ) : (
                  <SunMedium className="h-5 w-5" />
                )}
              </Button>
            </div>
          </div>

          <div className="mt-8 flex flex-1 flex-col justify-between gap-8">
            <div>
              <span className="academic-chip">{content.eyebrow}</span>
              <h1 className="mt-5 max-w-xl font-display text-3xl font-bold leading-tight text-ink sm:text-4xl">
                {content.title}
              </h1>
              <p className="mt-4 max-w-xl text-sm leading-7 text-muted">
                {content.description}
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {content.metrics.map((item) => {
                const Icon = item.icon

                return (
                  <div
                    key={item.label}
                    className="rounded-2xl border border-line bg-panel p-5 shadow-sm"
                  >
                    <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-soft text-brand-700">
                      <Icon className="h-5 w-5" />
                    </span>
                    <p className="mt-4 text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">
                      {item.label}
                    </p>
                    <p className="mt-2 font-display text-xl font-bold text-ink">{item.value}</p>
                  </div>
                )
              })}
            </div>

            <div className="rounded-2xl bg-gradient-to-br from-brand-600 via-brand-500 to-accent-500 p-5 text-white">
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-white/75">
                Why this flow works
              </p>
              <div className="mt-5 space-y-4">
                {content.bullets.map((item) => (
                  <div key={item} className="flex items-start gap-3">
                    <span className="mt-1 flex h-6 w-6 items-center justify-center rounded-full bg-white/15">
                      <Sparkles className="h-3.5 w-3.5" />
                    </span>
                    <p className="text-sm leading-7 text-white/88">{item}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="surface-panel flex items-center justify-center p-4 sm:p-8">
          <div className="w-full max-w-[560px]">
            <Outlet />
          </div>
        </section>
      </div>
    </div>
  )
}

export default AuthLayout
