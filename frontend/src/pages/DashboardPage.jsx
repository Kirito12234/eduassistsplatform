import { Suspense, lazy, useState } from 'react'
import {
  BookOpenCheck,
  CalendarDays,
  MessageSquareText,
  Send,
  Sparkles,
  UsersRound,
} from 'lucide-react'

import MetricCard from '../components/MetricCard.jsx'
import StatePanel from '../components/StatePanel.jsx'
import TutorSpotlight from '../components/TutorSpotlight.jsx'
import AppCard from '../components/ui/AppCard.jsx'
import Button from '../components/ui/Button.jsx'
import DataTable from '../components/ui/DataTable.jsx'
import Input from '../components/ui/Input.jsx'
import { workflowHighlights } from '../data/platformHighlights.js'
import { useAppContext } from '../hooks/useAppContext.js'
import api from '../services/apiService.js'

const ChartCard = lazy(() => import('../components/ChartCard.jsx'))
const apiOrigin = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api').replace('/api', '')

function assetUrl(path) {
  if (!path) return ''
  return path.startsWith('http') ? path : `${apiOrigin}${path}`
}

const metricIcons = {
  students: UsersRound,
  sessions: CalendarDays,
  guardians: MessageSquareText,
  outcomes: BookOpenCheck,
}

function DashboardPage() {
  const { dashboard, error, loading, refreshDashboard } = useAppContext()
  const [guardianUpdate, setGuardianUpdate] = useState('')
  const [quickActionStatus, setQuickActionStatus] = useState('')
  const [isWorking, setIsWorking] = useState(false)

  const runQuickAction = async (label, action, successMessage) => {
    setIsWorking(true)
    setQuickActionStatus(`${label}...`)

    try {
      await action()
      setQuickActionStatus(successMessage)
    } catch (error) {
      setQuickActionStatus(error.response?.data?.message || error.message || 'Action failed')
    } finally {
      setIsWorking(false)
    }
  }

  const exportStudentReport = () => {
    const blob = new Blob([JSON.stringify(dashboard.studentMilestones, null, 2)], {
      type: 'application/json',
    })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'eduassist-student-readiness-report.json'
    link.click()
    URL.revokeObjectURL(url)
    setQuickActionStatus('Student readiness report exported.')
  }

  if (loading) {
    return (
      <StatePanel
        title="Loading the academic dashboard"
        description="Axios is pulling live MongoDB dashboard data through the backend API."
      />
    )
  }

  if (error || !dashboard) {
    return (
      <StatePanel
        title="Dashboard snapshot unavailable"
        description={error}
        actionLabel="Reload snapshot"
        onAction={refreshDashboard}
      />
    )
  }

  const studentRows = dashboard.studentMilestones.map((student, index) => ({
    ...student,
    leadTutor: dashboard.tutors[index % dashboard.tutors.length].name,
  }))

  const studentColumns = [
    {
      key: 'name',
      header: 'Student',
      render: (row) => (
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-soft text-sm font-bold text-brand-700">
            {row.avatarUrl ? (
              <img src={assetUrl(row.avatarUrl)} alt={row.name} className="h-full w-full object-cover" />
            ) : (
              row.name?.slice(0, 1) || 'S'
            )}
          </div>
          <div>
            <p className="font-semibold text-ink">{row.name}</p>
            <p className="mt-1 text-xs uppercase tracking-[0.18em] text-muted">
              {row.grade}
            </p>
          </div>
        </div>
      ),
    },
    {
      key: 'subject',
      header: 'Subject',
    },
    {
      key: 'progress',
      header: 'Readiness',
      render: (row) => (
        <span className="rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700">
          {row.progress}% ready
        </span>
      ),
    },
    {
      key: 'leadTutor',
      header: 'Lead tutor',
    },
    {
      key: 'note',
      header: 'Teaching note',
      render: (row) => (
        <p className="max-w-sm text-sm leading-6 text-muted">{row.note}</p>
      ),
    },
  ]

  return (
    <div className="animate-rise-in space-y-6">
      <section className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
        <AppCard
          eyebrow="Executive overview"
          title="Performance snapshot"
          description="Live stat cards summarize students, bookings, notifications, and payments from the backend."
        >
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {dashboard.overview.map((metric) => {
              const Icon = metricIcons[metric.id] ?? BookOpenCheck

              return (
                <MetricCard
                  key={metric.id}
                  icon={Icon}
                  label={metric.label}
                  value={metric.value}
                  change={metric.change}
                />
              )
            })}
          </div>
        </AppCard>

        <AppCard
          eyebrow="Communication flow"
          title="Quick actions and briefing"
          description="Buttons and inputs are styled as a single design language so scheduling, outreach, and internal notes feel native to the same product."
        >
          <Input
            label="Guardian update"
            leadingIcon={MessageSquareText}
            placeholder="Draft a short message about this week's tutoring progress"
            helperText="Protected notification and AI endpoints are available through the API service."
            value={guardianUpdate}
            onChange={(event) => setGuardianUpdate(event.target.value)}
          />

          <div className="mt-4 flex flex-wrap gap-3">
            <Button
              disabled={isWorking || !dashboard.studentMilestones[0]?.userId}
              icon={Send}
              onClick={() =>
                runQuickAction(
                  'Sending summary',
                  async () => {
                    await api.notifications.create({
                      user: dashboard.studentMilestones[0]?.userId,
                      title: 'Weekly tutoring summary',
                      message: guardianUpdate || 'Your tutoring progress summary is ready.',
                      type: 'guardian-update',
                    })
                    await refreshDashboard()
                  },
                  'Summary notification sent.',
                )
              }
            >
              Send summary
            </Button>
            <Button
              disabled={isWorking}
              variant="secondary"
              icon={Sparkles}
              onClick={() =>
                runQuickAction(
                  'Generating recap',
                  async () => {
                    const result = await api.ai.teacherTools({
                      task: guardianUpdate || 'weekly learner progress recap',
                      subject: dashboard.studentMilestones.map((student) => student.subject).join(', '),
                    })
                    setGuardianUpdate(
                      result.data?.generatedText ||
                        result.data?.output ||
                        result.output ||
                        'AI recap generated.',
                    )
                  },
                  'AI recap generated in the text field.',
                )
              }
            >
              Generate recap
            </Button>
            <Button
              disabled={isWorking}
              variant="ghost"
              onClick={() => {
                localStorage.setItem('eduassist:teacher-draft', guardianUpdate)
                setQuickActionStatus('Draft saved in this browser session.')
              }}
            >
              Save draft
            </Button>
          </div>
          {quickActionStatus ? (
            <div className="mt-4 rounded-xl border border-line bg-soft/70 px-4 py-3 text-sm font-medium text-muted-strong">
              {quickActionStatus}
            </div>
          ) : null}

          <div className="mt-6 space-y-3">
            {workflowHighlights.map((item) => (
              <div
                key={item.title}
                className="rounded-[24px] border border-line bg-soft/70 p-4"
              >
                <h3 className="font-display text-lg text-ink">{item.title}</h3>
                <p className="mt-2 text-sm leading-6 text-muted">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </AppCard>
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.05fr_0.95fr]">
        <Suspense
          fallback={
            <AppCard
              eyebrow="Engagement analytics"
              title="Loading weekly session rhythm"
              description="The chart is split into a separate chunk so the rest of the dashboard loads faster."
            >
              <div className="h-80 rounded-[28px] bg-soft/80" />
            </AppCard>
          }
        >
          <ChartCard data={dashboard.engagementTrend} />
        </Suspense>

        <AppCard
          eyebrow="Today"
          title="Upcoming sessions"
          description="A compact agenda surface for tutors, coordinators, and family communication teams."
        >
          <div className="space-y-4">
            {dashboard.upcomingSessions.map((session) => (
              <div
                key={session.id}
                className="rounded-[24px] border border-line bg-panel p-5 shadow-sm"
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <p className="font-display text-lg text-ink">
                      {session.student} - {session.subject}
                    </p>
                    <p className="mt-1 text-sm text-muted">
                      {session.tutor} - {session.goal}
                    </p>
                  </div>
                  <span className="rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700">
                    {session.status}
                  </span>
                </div>

                <div className="mt-4 flex flex-wrap gap-3 text-sm text-muted-strong">
                  <span className="rounded-full bg-soft px-3 py-2">{session.time}</span>
                  <span className="rounded-full bg-soft px-3 py-2">
                    {session.duration}
                  </span>
                  <span className="rounded-full bg-soft px-3 py-2">{session.mode}</span>
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  <Button
                    disabled={isWorking || session.status !== 'pending'}
                    size="sm"
                    onClick={() =>
                      runQuickAction(
                        'Accepting session',
                        async () => {
                          await api.bookings.accept(session.id)
                          await refreshDashboard()
                        },
                        'Session accepted and student notified.',
                      )
                    }
                  >
                    Accept
                  </Button>
                  <Button
                    disabled={isWorking || session.status !== 'pending'}
                    size="sm"
                    variant="secondary"
                    onClick={() =>
                      runQuickAction(
                        'Rejecting session',
                        async () => {
                          await api.bookings.reject(session.id)
                          await refreshDashboard()
                        },
                        'Session rejected and student notified.',
                      )
                    }
                  >
                    Reject
                  </Button>
                  <Button
                    disabled={isWorking || session.status !== 'accepted'}
                    size="sm"
                    variant="secondary"
                    onClick={() =>
                      runQuickAction(
                        'Completing session',
                        async () => {
                          await api.bookings.complete(session.id)
                          await refreshDashboard()
                        },
                        'Session completed in database.',
                      )
                    }
                  >
                    Complete
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </AppCard>
      </section>

      <section className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
        <AppCard
          eyebrow="Tutor roster"
          title="Trusted teaching bench"
          description="Tutor cards are loaded from teacher profiles stored in MongoDB."
        >
          <TutorSpotlight tutors={dashboard.tutors} />
        </AppCard>

        <AppCard
          eyebrow="Readiness table"
          title="Student outcomes ready for reporting"
          description="Student rows are loaded from student profiles stored in MongoDB."
          actions={
            <Button variant="secondary" onClick={exportStudentReport}>
              Open detailed report
            </Button>
          }
        >
          <DataTable columns={studentColumns} rowKey="name" rows={studentRows} />
        </AppCard>
      </section>
    </div>
  )
}

export default DashboardPage
