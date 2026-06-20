import { ArrowRight, Bell, BookOpenCheck, BrainCircuit, CalendarDays, CreditCard } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'

import AppCard from '../../components/ui/AppCard.jsx'
import Button from '../../components/ui/Button.jsx'
import DataTable from '../../components/ui/DataTable.jsx'
import { getStoredSession } from '../../services/authService.js'
import {
  loadStudentWorkspace,
  mapBooking,
  mapCourse,
  mapNotification,
  mapPayment,
} from '../../services/studentWorkspaceService.js'

function StudentOverviewPage() {
  const { user } = getStoredSession()
  const [workspace, setWorkspace] = useState({ courses: [], bookings: [], notifications: [], payments: [], assignments: [], quizResults: [] })
  const [status, setStatus] = useState('Loading your live learning workspace...')

  useEffect(() => {
    let active = true
    async function load() {
      try {
        const result = await loadStudentWorkspace()
        if (active) {
          setWorkspace(result)
          setStatus('')
        }
      } catch (error) {
        if (active) setStatus(error.response?.data?.message || 'Student workspace could not be loaded.')
      }
    }
    void load()
    return () => { active = false }
  }, [])

  const courses = useMemo(() => workspace.courses.map(mapCourse), [workspace.courses])
  const enrolledCourses = useMemo(() => courses.filter((course) => course.raw?.enrolledStudents?.some((student) => String(student?._id || student) === String(user?._id))), [courses, user?._id])
  const bookings = useMemo(() => workspace.bookings.map(mapBooking), [workspace.bookings])
  const notifications = useMemo(() => workspace.notifications.map(mapNotification), [workspace.notifications])
  const payments = useMemo(() => workspace.payments.map(mapPayment), [workspace.payments])
  const quizAverage = workspace.quizResults?.length
    ? Math.round(workspace.quizResults.reduce((sum, item) => sum + (item.totalMarks ? (item.score / item.totalMarks) * 100 : 0), 0) / workspace.quizResults.length)
    : 0

  const metrics = [
    { label: 'Enrolled courses', value: enrolledCourses.length, detail: `${courses.length} published courses available` },
    { label: 'Upcoming bookings', value: bookings.filter((item) => ['pending', 'accepted'].includes(item.status)).length, detail: `${bookings.length} total bookings` },
    { label: 'Quiz average', value: `${quizAverage}%`, detail: `${workspace.quizResults?.length || 0} saved attempts` },
    { label: 'Unread alerts', value: notifications.filter((item) => !item.isRead).length, detail: `${notifications.length} notifications` },
  ]

  const bookingColumns = [
    { key: 'subject', header: 'Subject' },
    { key: 'tutor', header: 'Tutor' },
    { key: 'date', header: 'Date' },
    { key: 'status', header: 'Status' },
  ]

  return (
    <div className="animate-rise-in space-y-6">
      {status ? <div className="rounded-xl border border-line bg-soft/70 px-4 py-3 text-sm text-muted-strong">{status}</div> : null}
      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {metrics.map((metric) => <article key={metric.label} className="rounded-[26px] border border-line bg-panel p-5 shadow-sm"><p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted">{metric.label}</p><p className="mt-3 font-display text-3xl text-ink">{metric.value}</p><p className="mt-3 text-sm text-muted">{metric.detail}</p></article>)}
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.05fr_0.95fr]">
        <AppCard eyebrow="Continue learning" title="Your live enrolled courses" actions={<Button as={Link} to="/student-dashboard/my-courses" variant="secondary">Open all courses</Button>}>
          <div className="grid gap-4">
            {enrolledCourses.slice(0, 3).map((course) => <div key={course.id} className="rounded-[24px] border border-line bg-panel p-5"><div className="flex items-start justify-between gap-3"><div><h3 className="font-display text-xl text-ink">{course.title}</h3><p className="mt-1 text-sm text-muted">{course.teacher} - {course.subject}</p></div><BookOpenCheck className="h-6 w-6 text-brand-700" /></div><p className="mt-3 text-sm leading-6 text-muted">{course.summary}</p><Button as={Link} to={`/student-dashboard/course/${course.id}`} className="mt-4" size="sm">Continue studying</Button></div>)}
            {!enrolledCourses.length ? <p className="text-sm text-muted">No enrolled courses. Open Find Courses to begin.</p> : null}
          </div>
        </AppCard>

        <AppCard eyebrow="AI learning" title="Personalized help is ready" description="AI uses your topic, goal, and performance history to create practice, summaries, flashcards, and plans.">
          <div className="grid gap-3">
            <Button as={Link} to="/student-dashboard/ai-assistant?focus=chat" icon={BrainCircuit}>Ask AI assistant</Button>
            <Button as={Link} to="/student-dashboard/quizzes" variant="secondary">Take a quiz</Button>
            <Button as={Link} to="/student-dashboard/flashcards-summaries" variant="secondary">Generate revision tools</Button>
          </div>
        </AppCard>
      </section>

      <section className="grid gap-6 xl:grid-cols-2">
        <AppCard eyebrow="Bookings" title="Upcoming tutoring sessions" actions={<Button as={Link} to="/student-dashboard/my-bookings" variant="ghost" icon={ArrowRight}>Manage bookings</Button>}><DataTable columns={bookingColumns} rowKey="id" rows={bookings.slice(0, 5)} /></AppCard>
        <AppCard eyebrow="Notifications" title="Recent teacher and course updates" actions={<Button as={Link} to="/student-dashboard/notifications" variant="secondary" icon={Bell}>Open notifications</Button>}><div className="space-y-3">{notifications.slice(0, 5).map((item) => <div key={item.id} className="rounded-[20px] bg-soft/70 p-4"><p className="font-semibold text-ink">{item.title}</p><p className="mt-2 text-sm text-muted">{item.message}</p></div>)}{!notifications.length ? <p className="text-sm text-muted">No notifications yet.</p> : null}</div></AppCard>
      </section>

      <section className="grid gap-6 md:grid-cols-3">
        <AppCard eyebrow="Assignments" title={`${workspace.assignments?.length || 0} available`}><Button as={Link} to="/student-dashboard/my-courses" variant="secondary">Open assignments</Button></AppCard>
        <AppCard eyebrow="Payments" title={`${payments.length} records`}><Button as={Link} to="/student-dashboard/payments" variant="secondary" icon={CreditCard}>Manage payments</Button></AppCard>
        <AppCard eyebrow="Schedule" title={`${bookings.length} sessions`}><Button as={Link} to="/student-dashboard/my-bookings" variant="secondary" icon={CalendarDays}>Open schedule</Button></AppCard>
      </section>
    </div>
  )
}

export default StudentOverviewPage
