import { Bell, Menu, Search, Sparkles, X } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom'

import StudentDashboardSidebar from '../components/student/StudentDashboardSidebar.jsx'
import Button from '../components/ui/Button.jsx'
import Input from '../components/ui/Input.jsx'
import {
  studentDashboardNavigation,
  studentOverviewMetrics,
  studentProfile,
} from '../data/studentDashboard.js'
import api from '../services/apiService.js'
import { getStoredSession, saveUser } from '../services/authService.js'

const apiOrigin = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api').replace('/api', '')

function assetUrl(path) {
  if (!path) return ''
  return path.startsWith('http') ? path : `${apiOrigin}${path}`
}

function StudentDashboardLayout() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)
  const [currentUser, setCurrentUser] = useState(() => getStoredSession().user)
  const [currentProfile, setCurrentProfile] = useState(null)
  const [unreadNotifications, setUnreadNotifications] = useState(0)
  const [studentBookings, setStudentBookings] = useState([])
  const [search, setSearch] = useState('')
  const location = useLocation()
  const navigate = useNavigate()

  const currentSection = location.pathname.startsWith('/student-dashboard/course/')
    ? {
        eyebrow: 'Course study',
        title: 'Study teacher lessons and track your completion',
        detail: 'Open each lesson, review the teacher content, and mark your progress as you learn.',
      }
    : studentDashboardNavigation.find(({ path }) => path === location.pathname) ?? studentDashboardNavigation[0]

  const nextBooking = useMemo(() => studentBookings
    .filter((booking) => ['pending', 'accepted'].includes(booking.status))
    .sort((a, b) => new Date(a.date) - new Date(b.date))[0], [studentBookings])
  const displayName = currentUser?.name || studentProfile.name
  const avatarUrl = assetUrl(currentUser?.avatarUrl || currentProfile?.photoUrl)
  const grade = currentProfile?.educationLevel || studentProfile.grade
  const focusMode = currentProfile?.subjectsInterested?.[0] || studentProfile.focusMode
  const tutorLabel = currentProfile?.preferredStudyTime || studentProfile.tutor
  const target = currentProfile?.learningGoals || studentProfile.target

  useEffect(() => {
    let active = true

    async function loadCurrentStudent() {
      try {
        const session = await api.auth.me()
        if (!active) return
        setCurrentUser(session.user)
        saveUser(session.user)

        const profilesResult = await api.studentProfiles.me()
        const profile = profilesResult.profile

        if (active && profile) {
          setCurrentProfile(profile)
        }
        const [notificationsResult, bookingsResult] = await Promise.all([
          api.notifications.list(),
          api.bookings.student(),
        ])
        if (active) {
          setUnreadNotifications((notificationsResult.notifications || []).filter((item) => !item.isRead).length)
          setStudentBookings(bookingsResult.bookings || [])
        }
      } catch {
        const stored = getStoredSession().user
        if (active && stored) {
          setCurrentUser(stored)
        }
      }
    }

    const handleUserUpdated = (event) => {
      setCurrentUser(event.detail)
    }

    window.addEventListener('eduassist:user-updated', handleUserUpdated)
    window.addEventListener('eduassist:profile-updated', loadCurrentStudent)
    void loadCurrentStudent()

    return () => {
      active = false
      window.removeEventListener('eduassist:user-updated', handleUserUpdated)
      window.removeEventListener('eduassist:profile-updated', loadCurrentStudent)
    }
  }, [])

  useEffect(() => {
    let active = true
    const refreshNotificationCount = async () => {
      try {
        const result = await api.notifications.list()
        if (active) {
          setUnreadNotifications((result.notifications || []).filter((item) => !item.isRead).length)
        }
      } catch {
        // Authentication handling is owned by the API client and protected route.
      }
    }

    window.addEventListener('eduassist:notifications-updated', refreshNotificationCount)
    void refreshNotificationCount()

    return () => {
      active = false
      window.removeEventListener('eduassist:notifications-updated', refreshNotificationCount)
    }
  }, [location.pathname])

  useEffect(() => {
    let active = true
    const refreshBookings = async () => {
      try {
        const result = await api.bookings.student()
        if (active) setStudentBookings(result.bookings || [])
      } catch {
        // Protected routing handles expired sessions.
      }
    }

    window.addEventListener('eduassist:bookings-updated', refreshBookings)
    return () => {
      active = false
      window.removeEventListener('eduassist:bookings-updated', refreshBookings)
    }
  }, [])

  const submitSearch = (event) => {
    event.preventDefault()
    const query = search.trim()
    if (!query) return
    const text = query.toLowerCase()
    const path = /(quiz|test|question)/.test(text)
      ? '/student-dashboard/quizzes'
      : /(note|file|worksheet|upload)/.test(text)
        ? '/student-dashboard/upload-materials'
        : /(teacher|tutor)/.test(text)
          ? '/student-dashboard/find-teachers'
          : /(course|lesson|study)/.test(text)
            ? '/student-dashboard/find-courses'
            : '/student-dashboard/ai-assistant'
    navigate(`${path}?q=${encodeURIComponent(query)}`)
  }

  return (
    <div className="min-h-screen bg-page text-ink">
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute left-[-8%] top-[-10%] h-96 w-96 rounded-full bg-brand-300/22 blur-3xl" />
        <div className="absolute right-[-10%] top-[10%] h-[30rem] w-[30rem] rounded-full bg-accent-400/18 blur-3xl" />
        <div className="absolute bottom-[-10%] left-[24%] h-80 w-80 rounded-full bg-sky-300/14 blur-3xl" />
      </div>

      <div className="relative mx-auto flex min-h-screen w-full max-w-[1600px] gap-4 px-4 py-4 sm:px-6">
        {isSidebarOpen ? (
          <button
            type="button"
            aria-label="Close student navigation"
            onClick={() => setIsSidebarOpen(false)}
            className="fixed inset-0 z-40 bg-slate-950/40 backdrop-blur-sm lg:hidden"
          />
        ) : null}

        <div
          className={`fixed inset-y-4 left-4 z-50 w-[320px] transition-transform duration-300 lg:static lg:translate-x-0 ${
            isSidebarOpen ? 'translate-x-0' : '-translate-x-[120%]'
          }`}
        >
          <div className="relative h-full">
            <button
              type="button"
              aria-label="Close student sidebar"
              onClick={() => setIsSidebarOpen(false)}
              className="absolute right-4 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-2xl border border-white/15 bg-white/10 text-white backdrop-blur-sm lg:hidden"
            >
              <X className="h-5 w-5" />
            </button>

            <StudentDashboardSidebar
              currentProfile={currentProfile}
              currentUser={currentUser}
              onNavigate={() => setIsSidebarOpen(false)}
            />
          </div>
        </div>

        <div className="flex min-h-screen flex-1 flex-col lg:pl-2">
          <header className="surface-panel p-4 sm:p-5">
            <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
              <div className="flex items-center gap-3">
                <Button
                  variant="secondary"
                  size="icon"
                  className="lg:hidden"
                  onClick={() => setIsSidebarOpen(true)}
                  aria-label="Open student navigation"
                >
                  <Menu className="h-5 w-5" />
                </Button>

                {avatarUrl ? (
                  <img
                    src={avatarUrl}
                    alt={displayName}
                    className="hidden h-12 w-12 rounded-2xl object-cover lg:block"
                  />
                ) : null}

                <div className="hidden lg:block">
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted">
                    Student dashboard
                  </p>
                  <p className="mt-1 font-display text-2xl text-ink">
                    {displayName}
                  </p>
                </div>
              </div>

              <form onSubmit={submitSearch} className="flex-1 xl:max-w-xl">
                <Input
                  aria-label="Search inside student dashboard"
                  leadingIcon={Search}
                  placeholder="Search notes, flashcards, quizzes, or courses"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                />
              </form>

              <div className="flex flex-wrap items-center gap-3">
                <Button as={Link} to="/student-dashboard/ai-assistant?focus=chat" variant="secondary">
                  Ask AI
                </Button>
                <Button as={Link} to="/student-dashboard/find-courses">
                  Find courses
                </Button>
                <Button
                  as={Link}
                  to="/student-dashboard/notifications"
                  variant="secondary"
                  size="icon"
                  className="relative"
                  aria-label="Student notifications"
                >
                  <Bell className="h-5 w-5" />
                  {unreadNotifications > 0 ? (
                    <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
                      {unreadNotifications > 99 ? '99+' : unreadNotifications}
                    </span>
                  ) : null}
                </Button>
              </div>
            </div>
          </header>

          <section className="surface-panel relative mt-6 overflow-hidden p-6 sm:p-8">
            <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-r from-brand-500/15 via-accent-500/12 to-sky-400/15" />

            <div className="relative grid gap-6 xl:grid-cols-[1.12fr_0.88fr]">
              <div>
                <span className="academic-chip">
                  {currentSection.eyebrow} / learner workspace
                </span>
                <h1 className="mt-5 max-w-3xl font-display text-3xl text-ink sm:text-[2.9rem]">
                  {currentSection.title}
                </h1>
                <p className="mt-4 max-w-2xl text-sm leading-7 text-muted">
                  {currentSection.detail}
                </p>

                <div className="mt-6 flex flex-wrap gap-3">
                  <span className="rounded-full bg-soft px-4 py-2 text-sm font-medium text-muted-strong">
                    {grade}
                  </span>
                  <span className="rounded-full bg-soft px-4 py-2 text-sm font-medium text-muted-strong">
                    {focusMode}
                  </span>
                  <span className="rounded-full bg-soft px-4 py-2 text-sm font-medium text-muted-strong">
                    Preference: {tutorLabel}
                  </span>
                  <span className="rounded-full bg-soft px-4 py-2 text-sm font-medium text-muted-strong">
                    Goal: {target}
                  </span>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-[26px] border border-line bg-panel p-5 shadow-sm">
                  <p className="text-xs font-semibold uppercase tracking-[0.22em] text-muted">
                    Today focus
                  </p>
                  <p className="mt-4 font-display text-3xl text-ink">
                    {studentProfile.streak}
                  </p>
                  <p className="mt-3 text-sm leading-6 text-muted">
                    Keep the streak active with one quiz, one flashcard review, and your next session prep.
                  </p>
                </div>

                <div className="rounded-[26px] border border-line bg-panel p-5 shadow-sm">
                  <p className="text-xs font-semibold uppercase tracking-[0.22em] text-muted">
                    Next session
                  </p>
                  <p className="mt-4 font-display text-3xl text-ink">
                    {nextBooking?.date
                      ? `${new Date(nextBooking.date).toLocaleDateString()}, ${nextBooking.time}`
                      : 'No booking yet'}
                  </p>
                  <p className="mt-3 text-sm leading-6 text-muted">
                    {nextBooking
                      ? `${nextBooking.subject} with ${nextBooking.teacher?.name || 'Teacher'} - ${nextBooking.location || nextBooking.mode}`
                      : `Book a tutor to create the first session for ${displayName}.`}
                  </p>
                </div>

                <div className="rounded-[26px] border border-line bg-panel p-5 shadow-sm sm:col-span-2">
                  <div className="grid gap-4 md:grid-cols-4">
                    {studentOverviewMetrics.map((metric) => (
                      <div key={metric.id}>
                        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted">
                          {metric.label}
                        </p>
                        <p className="mt-2 font-display text-2xl text-ink">{metric.value}</p>
                      </div>
                    ))}
                  </div>
                  <div className="mt-4 flex items-start gap-3 rounded-[22px] bg-soft/70 p-4">
                    <Sparkles className="mt-1 h-5 w-5 text-accent-500" />
                    <p className="text-sm leading-6 text-muted">
                      This learner dashboard is intentionally designed around study habits, AI help, revision tools, and bookings rather than teacher operations.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </section>

          <main className="mt-6 flex-1">
            <Outlet />
          </main>

          <footer className="mt-6 rounded-[28px] border border-line bg-panel px-5 py-5 shadow-sm">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <p className="text-sm text-muted">
                Student dashboard uses live APIs when available and falls back to sample learning data on an empty database.
              </p>
              <div className="flex flex-wrap gap-3 text-sm text-muted-strong">
                <Link to="/student-dashboard/quizzes">Quizzes</Link>
                <Link to="/student-dashboard/flashcards-summaries">
                  Flashcards
                </Link>
                <Link to="/student-dashboard/analytics">Analytics</Link>
              </div>
            </div>
          </footer>
        </div>
      </div>
    </div>
  )
}

export default StudentDashboardLayout
