import {
  CalendarClock,
  CircleCheckBig,
  Search,
  Sparkles,
  TimerReset,
  Video,
} from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'

import MetricCard from '../components/MetricCard.jsx'
import StatePanel from '../components/StatePanel.jsx'
import AppCard from '../components/ui/AppCard.jsx'
import Button from '../components/ui/Button.jsx'
import DataTable from '../components/ui/DataTable.jsx'
import Input from '../components/ui/Input.jsx'
import { useAppContext } from '../hooks/useAppContext.js'
import api from '../services/apiService.js'
import { loadTeacherWorkspace, mapTeacherBooking } from '../services/teacherWorkspaceService.js'

function statusClasses(status) {
  if (status === 'Confirmed' || status === 'accepted') {
    return 'bg-brand-50 text-brand-700'
  }

  return 'bg-soft text-muted-strong'
}

function SchedulePage() {
  const [searchParams] = useSearchParams()
  const { dashboard, error, loading, refreshDashboard } = useAppContext()
  const [search, setSearch] = useState(() => searchParams.get('q') || '')
  const [mode, setMode] = useState('')
  const [status, setStatus] = useState('')
  const [bookings, setBookings] = useState([])
  const [aiPrep, setAiPrep] = useState('')
  const [isWorking, setIsWorking] = useState(false)

  const refreshTeacherSchedule = async () => {
    const workspace = await loadTeacherWorkspace()
    setBookings(workspace.bookings)
    return workspace.bookings
  }

  useEffect(() => {
    let active = true

    async function loadSchedule() {
      try {
        const workspace = await loadTeacherWorkspace()
        if (active) {
          setBookings(workspace.bookings)
        }
      } catch (error) {
        if (active) {
          setStatus(error.response?.data?.message || 'Teacher bookings could not be loaded.')
        }
      }
    }

    void loadSchedule()

    return () => {
      active = false
    }
  }, [])

  const runAction = async (label, action, successMessage) => {
    setIsWorking(true)
    setStatus(`${label}...`)

    try {
      await action()
      await refreshDashboard()
      window.dispatchEvent(new Event('eduassist:notifications-updated'))
      setStatus(successMessage)
    } catch (error) {
      setStatus(error.response?.data?.message || error.message || 'Action failed')
    } finally {
      setIsWorking(false)
    }
  }

  const liveSessions = useMemo(() => bookings.map(mapTeacherBooking), [bookings])

  if (loading) {
    return (
      <StatePanel
        title="Assembling the session schedule"
        description="The schedule page reuses the shared snapshot so timing, status, and learner context remain consistent across the app."
      />
    )
  }

  if (error || !dashboard) {
    return (
      <StatePanel
        title="Schedule snapshot unavailable"
        description={error}
        actionLabel="Try again"
        onAction={refreshDashboard}
      />
    )
  }

  const searchText = search.trim().toLowerCase()
  const modeText = mode.trim().toLowerCase()
  const sessions = liveSessions.length ? liveSessions : dashboard.upcomingSessions
  const filteredSessions = sessions.filter((session) => {
    const haystack = `${session.student} ${session.tutor} ${session.subject} ${session.mode} ${session.status}`.toLowerCase()
    return (!searchText || haystack.includes(searchText)) && (!modeText || haystack.includes(modeText))
  })
  const totalSessions = filteredSessions.length
  const onlineSessions = filteredSessions.filter(
    (session) => session.mode === 'Online',
  ).length
  const confirmedSessions = filteredSessions.filter(
    (session) => session.status === 'Confirmed' || session.status === 'accepted',
  ).length
  const pendingRequests = liveSessions.filter((session) => session.status === 'pending')
  const acceptRequest = (session) =>
    runAction(
      'Accepting booking',
      async () => {
        await api.bookings.accept(session.raw._id)
        await refreshTeacherSchedule()
      },
      'Booking accepted. Student can now enroll and learn from your online course.',
    )
  const rejectRequest = (session) =>
    runAction(
      'Rejecting booking',
      async () => {
        await api.bookings.reject(session.raw._id)
        await refreshTeacherSchedule()
      },
      'Booking rejected and student notified.',
    )

  const exportSchedule = () => {
    const escapeCalendarText = (value) => String(value || '')
      .replace(/\\/g, '\\\\').replace(/,/g, '\\,').replace(/;/g, '\\;').replace(/\n/g, '\\n')
    const toCalendarDate = (session) => {
      const dateValue = session.raw?.date || new Date().toISOString()
      const date = new Date(dateValue)
      const [hours = '09', minutes = '00'] = String(session.raw?.time || '09:00').split(':')
      date.setHours(Number(hours) || 9, Number(minutes) || 0, 0, 0)
      return date
    }
    const formatCalendarDate = (date) => date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z')
    const events = filteredSessions.map((session) => {
      const startDate = toCalendarDate(session)
      const endDate = new Date(startDate)
      endDate.setMinutes(endDate.getMinutes() + 60)
      return [
        'BEGIN:VEVENT',
        `UID:${session.id}@eduassist.local`,
        `DTSTART:${formatCalendarDate(startDate)}`,
        `DTEND:${formatCalendarDate(endDate)}`,
        `SUMMARY:${escapeCalendarText(`${session.subject} tutoring with ${session.student}`)}`,
        `DESCRIPTION:${escapeCalendarText(`${session.mode} - ${session.goal}`)}`,
        `LOCATION:${escapeCalendarText(session.raw?.location || session.mode)}`,
        'END:VEVENT',
      ].join('\r\n')
    })
    const calendar = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//EduAssist//Teacher Schedule//EN', ...events, 'END:VCALENDAR'].join('\r\n')
    const blob = new Blob([calendar], { type: 'text/calendar;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'eduassist-teacher-schedule.ics'
    link.click()
    URL.revokeObjectURL(url)
    setStatus(`${filteredSessions.length} sessions exported to an iCalendar file.`)
  }

  const sessionColumns = [
    {
      key: 'student',
      header: 'Student',
      render: (row) => (
        <div>
          <p className="font-semibold text-ink">{row.student}</p>
          <p className="mt-1 text-xs uppercase tracking-[0.18em] text-muted">
            {row.subject}
          </p>
        </div>
      ),
    },
    {
      key: 'tutor',
      header: 'Tutor',
    },
    {
      key: 'time',
      header: 'Time',
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => (
        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${statusClasses(row.status)}`}>
          {row.status}
        </span>
      ),
    },
    {
      key: 'mode',
      header: 'Mode',
    },
    {
      key: 'goal',
      header: 'Teaching goal',
      render: (row) => <p className="max-w-sm text-sm leading-6 text-muted">{row.goal}</p>,
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (row) => (
        <div className="flex flex-wrap gap-2">
          <Button
            disabled={isWorking || !row.raw?._id || row.status !== 'pending'}
            size="sm"
            onClick={() => acceptRequest(row)}
          >
            Accept
          </Button>
          <Button
            disabled={isWorking || !row.raw?._id || row.status !== 'pending'}
            size="sm"
            variant="secondary"
            onClick={() => rejectRequest(row)}
          >
            Reject
          </Button>
          <Button
            disabled={isWorking || !row.raw?._id || row.status !== 'accepted'}
            size="sm"
            variant="secondary"
            onClick={() =>
              runAction(
                'Completing booking',
                async () => {
                  await api.bookings.complete(row.raw._id)
                  await refreshTeacherSchedule()
                },
                'Booking completed in database.',
              )
            }
          >
            Complete
          </Button>
        </div>
      ),
    },
  ]

  return (
    <div className="animate-rise-in space-y-6">
      <section className="grid gap-4 md:grid-cols-3">
        <MetricCard
          icon={CalendarClock}
          label="Daily load"
          value={totalSessions}
          change="All upcoming sessions visible inside the shared planner."
        />
        <MetricCard
          icon={CircleCheckBig}
          label="Confirmed"
          value={confirmedSessions}
          change="Confirmed classes are ready for reminders and prep flows."
        />
        <MetricCard
          icon={Video}
          label="Online mix"
          value={onlineSessions}
          change="Online and in-person delivery stay visible in one schedule view."
        />
      </section>

      <AppCard
        eyebrow="Student requests"
        title="Accept booking requests to unlock online learning"
        description="When you accept a student's online booking, they are notified and can enroll in your online courses."
      >
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {pendingRequests.map((request) => (
            <article key={request.id} className="rounded-[24px] border border-line bg-panel p-5 shadow-sm">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted">New request</p>
                  <h3 className="mt-2 font-display text-xl text-ink">{request.student}</h3>
                  <p className="mt-1 text-sm text-muted">{request.subject} - {request.mode}</p>
                </div>
                <span className={`rounded-full px-3 py-1 text-xs font-semibold ${statusClasses(request.status)}`}>
                  {request.status}
                </span>
              </div>
              <div className="mt-4 flex flex-wrap gap-2 text-sm text-muted-strong">
                <span className="rounded-full bg-soft px-3 py-2">{request.time}</span>
                <span className="rounded-full bg-soft px-3 py-2">{request.duration}</span>
              </div>
              <p className="mt-4 text-sm leading-6 text-muted">{request.goal}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                <Button disabled={isWorking || !request.raw?._id} size="sm" onClick={() => acceptRequest(request)}>
                  Accept & unlock course
                </Button>
                <Button disabled={isWorking || !request.raw?._id} size="sm" variant="secondary" onClick={() => rejectRequest(request)}>
                  Reject
                </Button>
              </div>
            </article>
          ))}
          {!pendingRequests.length ? (
            <div className="rounded-[24px] border border-dashed border-line bg-soft/60 p-6 text-center md:col-span-2 xl:col-span-3">
              <CircleCheckBig className="mx-auto h-8 w-8 text-brand-700" />
              <p className="mt-4 font-semibold text-ink">No pending student booking requests</p>
              <p className="mt-2 text-sm text-muted">New student requests from Book session will appear here.</p>
            </div>
          ) : null}
        </div>
      </AppCard>

      <AppCard
        eyebrow="Schedule controls"
        title="Tutor calendar filters"
        description="Reusable inputs and buttons keep operations tools consistent whether you are filtering sessions, tutors, or academic notes."
      >
        <div className="grid gap-4 lg:grid-cols-[1.2fr_1fr_auto]">
          <Input
            label="Search sessions"
            leadingIcon={Search}
            placeholder="Search student, tutor, or subject"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
          <Input
            label="Delivery mode"
            leadingIcon={Video}
            placeholder="Online, in person, or hybrid"
            value={mode}
            onChange={(event) => setMode(event.target.value)}
          />
          <div className="flex items-end gap-3">
            <Button onClick={() => setStatus(`${filteredSessions.length} sessions match the current filters.`)}>
              Apply filters
            </Button>
            <Button variant="secondary" onClick={exportSchedule}>Sync calendar</Button>
            <Button disabled={isWorking} variant="secondary" onClick={() => runAction('Refreshing schedule', refreshTeacherSchedule, 'Teacher schedule refreshed.')}>
              Refresh
            </Button>
          </div>
        </div>
        {status ? (
          <div className="mt-4 rounded-xl border border-line bg-soft/70 px-4 py-3 text-sm font-medium text-muted-strong">
            {status}
          </div>
        ) : null}
      </AppCard>

      <section className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <AppCard
          eyebrow="Session table"
          title="Upcoming tutoring agenda"
          description="This reusable table can later power bulk updates, attendance workflows, and reminders."
        >
          <DataTable
            columns={sessionColumns}
            rowKey="id"
            rows={filteredSessions}
          />
        </AppCard>

        <AppCard
          eyebrow="Delivery notes"
          title="Teaching blocks at a glance"
          description="A complementary card layout keeps the same data useful for mobile review and quick standups."
        >
          <div className="space-y-4">
            {filteredSessions.map((session, index) => (
              <div
                key={session.id}
                className="rounded-[24px] border border-line bg-panel p-5 shadow-sm"
              >
                <div className="flex items-start gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-brand-50 text-brand-700">
                    <TimerReset className="h-5 w-5" />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted">
                          Session {index + 1}
                        </p>
                        <h3 className="mt-1 font-display text-xl text-ink">
                          {session.student}
                        </h3>
                        <p className="mt-1 text-sm text-muted">
                          {session.subject} with {session.tutor}
                        </p>
                      </div>

                      <span className={`rounded-full px-3 py-1 text-xs font-semibold ${statusClasses(session.status)}`}>
                        {session.status}
                      </span>
                    </div>

                    <div className="mt-4 flex flex-wrap gap-3 text-sm text-muted-strong">
                      <span className="rounded-full bg-soft px-3 py-2">{session.time}</span>
                      <span className="rounded-full bg-soft px-3 py-2">{session.duration}</span>
                      <span className="rounded-full bg-soft px-3 py-2">{session.mode}</span>
                    </div>

                    <p className="mt-4 text-sm leading-6 text-muted">{session.goal}</p>
                    <div className="mt-4 flex flex-wrap gap-2">
                      <Button
                        disabled={isWorking}
                        size="sm"
                        icon={Sparkles}
                        variant="secondary"
                        onClick={() =>
                          runAction(
                            'Generating AI prep note',
                            async () => {
                              const result = await api.ai.teacherTools({
                                task: `Prepare a session plan for ${session.student}`,
                                subject: session.subject,
                              })
                              setAiPrep(result.data?.generatedText || result.data?.output || result.output || 'AI prep note generated.')
                            },
                            'AI prep note generated below.',
                          )
                        }
                      >
                        AI prep
                      </Button>
                      <Button
                        disabled={isWorking || !session.raw?._id || session.status === 'completed'}
                        size="sm"
                        variant="ghost"
                        onClick={() =>
                          runAction(
                            'Cancelling booking',
                            async () => {
                              await api.bookings.cancel(session.raw._id)
                              await refreshTeacherSchedule()
                            },
                            'Booking cancelled and notification sent.',
                          )
                        }
                      >
                        Cancel
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
          {aiPrep ? (
            <div className="mt-4 rounded-xl border border-line bg-soft/70 px-4 py-3 text-sm leading-6 text-muted-strong">
              {aiPrep}
            </div>
          ) : null}
        </AppCard>
      </section>
    </div>
  )
}

export default SchedulePage
