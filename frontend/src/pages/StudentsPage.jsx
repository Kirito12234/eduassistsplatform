import { ArrowUpRight, GraduationCap, Search, Sparkles, UsersRound } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'

import StatePanel from '../components/StatePanel.jsx'
import TutorSpotlight from '../components/TutorSpotlight.jsx'
import AppCard from '../components/ui/AppCard.jsx'
import Button from '../components/ui/Button.jsx'
import DataTable from '../components/ui/DataTable.jsx'
import Input from '../components/ui/Input.jsx'
import { learningPrinciples } from '../data/platformHighlights.js'
import { useAppContext } from '../hooks/useAppContext.js'
import api from '../services/apiService.js'
import { loadTeacherWorkspace, mapTeacherStudent } from '../services/teacherWorkspaceService.js'

const apiOrigin = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api').replace('/api', '')

function assetUrl(path) {
  if (!path) return ''
  return path.startsWith('http') ? path : `${apiOrigin}${path}`
}

function StudentsPage() {
  const [searchParams] = useSearchParams()
  const { dashboard, error, loading, refreshDashboard } = useAppContext()
  const [search, setSearch] = useState(() => searchParams.get('q') || '')
  const [stage, setStage] = useState('')
  const [status, setStatus] = useState('')
  const [workspace, setWorkspace] = useState({ students: [], courses: [], assignments: [] })
  const [aiNote, setAiNote] = useState('')
  const [isWorking, setIsWorking] = useState(false)

  const refreshTeacherStudents = async () => {
    const nextWorkspace = await loadTeacherWorkspace()
    setWorkspace(nextWorkspace)
    return nextWorkspace
  }

  useEffect(() => {
    let active = true

    async function loadStudents() {
      try {
        const nextWorkspace = await loadTeacherWorkspace()
        if (active) {
          setWorkspace(nextWorkspace)
        }
      } catch (error) {
        if (active) {
          setStatus(error.response?.data?.message || 'Teacher student workspace could not be loaded.')
        }
      }
    }

    void loadStudents()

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
      setStatus(successMessage)
    } catch (error) {
      setStatus(error.response?.data?.message || error.message || 'Action failed')
    } finally {
      setIsWorking(false)
    }
  }

  const liveStudents = useMemo(() => workspace.students.map(mapTeacherStudent), [workspace.students])

  if (loading) {
    return (
      <StatePanel
        title="Preparing student success views"
        description="The student page is waiting on the shared dashboard context before rendering cohort tables and milestone cards."
      />
    )
  }

  if (error || !dashboard) {
    return (
      <StatePanel
        title="Student data unavailable"
        description={error}
        actionLabel="Retry"
        onAction={refreshDashboard}
      />
    )
  }

  const searchText = search.trim().toLowerCase()
  const stageText = stage.trim().toLowerCase()
  const baseStudents = liveStudents.length ? liveStudents : dashboard.studentMilestones
  const studentRows = baseStudents
    .map((student, index) => ({
      ...student,
      tutor: dashboard.tutors[index % dashboard.tutors.length].name,
      nextStep:
        index % 2 === 0
          ? 'Parent progress summary'
          : 'Checkpoint worksheet review',
    }))
    .filter((student) => {
      const haystack = `${student.name} ${student.grade} ${student.subject} ${student.tutor}`.toLowerCase()
      return (!searchText || haystack.includes(searchText)) && (!stageText || haystack.includes(stageText))
    })

  const exportStudents = () => {
    const blob = new Blob([JSON.stringify(studentRows, null, 2)], {
      type: 'application/json',
    })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'eduassist-students.json'
    link.click()
    URL.revokeObjectURL(url)
    setStatus('Filtered student list exported.')
  }

  const runPrincipleAction = (item) => runAction(
    'Generating AI intervention',
    async () => {
      const result = await api.ai.teacherTools({
        task: item.title.includes('Parent')
          ? 'Draft a concise parent progress update with one achievement and one next step'
          : 'Create a milestone assessment and intervention checklist for learner confidence',
        subject: studentRows.map((student) => student.subject).filter(Boolean).join(', ') || 'General learning',
      })
      setAiNote(result.data?.generatedText || result.data?.output || result.output || 'AI intervention generated.')
    },
    'AI intervention generated below.',
  )

  const studentColumns = [
    {
      key: 'name',
      header: 'Learner',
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
      header: 'Subject track',
    },
    {
      key: 'progress',
      header: 'Progress',
      render: (row) => (
        <div className="min-w-[140px]">
          <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-[0.18em] text-muted">
            <span>Readiness</span>
            <span>{row.progress}%</span>
          </div>
          <div className="mt-2 h-2 rounded-full bg-soft">
            <div
              className="h-2 rounded-full bg-gradient-to-r from-brand-600 to-accent-500"
              style={{ width: `${row.progress}%` }}
            />
          </div>
        </div>
      ),
    },
    {
      key: 'tutor',
      header: 'Lead tutor',
    },
    {
      key: 'nextStep',
      header: 'Next action',
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (row) => (
        <div className="flex flex-wrap gap-2">
          <Button
            disabled={isWorking || !row.userId}
            size="sm"
            onClick={() =>
              runAction(
                'Sending student update',
                async () => {
                  await api.notifications.create({
                    user: row.userId,
                    title: 'Teacher progress update',
                    message: `${row.name}, your teacher added a progress note for ${row.subject}.`,
                    type: 'profile',
                  })
                },
                'Student notification sent.',
              )
            }
          >
            Notify
          </Button>
          <Button
            disabled={isWorking}
            size="sm"
            variant="secondary"
            icon={Sparkles}
            onClick={() =>
              runAction(
                'Generating AI note',
                async () => {
                  const result = await api.ai.teacherTools({
                    task: `Write a short progress note and next step for ${row.name}`,
                    subject: row.subject,
                  })
                  setAiNote(result.data?.generatedText || result.data?.output || result.output || 'AI note generated.')
                },
                'AI student note generated.',
              )
            }
          >
            AI note
          </Button>
        </div>
      ),
    },
  ]

  return (
    <div className="animate-rise-in space-y-6">
      <AppCard
        eyebrow="Student management"
        title="Learner progress hub"
        description="Academic filters, quick actions, and data tables share the same design language so student operations feel coherent across roles."
      >
        <div className="grid gap-4 lg:grid-cols-[1.2fr_1fr_auto]">
          <Input
            label="Search learners"
            leadingIcon={Search}
            placeholder="Search student, guardian, or grade level"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
          <Input
            label="Learning stage"
            leadingIcon={GraduationCap}
            placeholder="Exam prep, onboarding, intervention"
            value={stage}
            onChange={(event) => setStage(event.target.value)}
          />
          <div className="flex items-end gap-3">
            <Button onClick={() => setStatus(`${studentRows.length} learners match the current filters.`)}>
              Apply filters
            </Button>
            <Button variant="secondary" onClick={exportStudents}>Export list</Button>
            <Button disabled={isWorking} variant="secondary" onClick={() => runAction('Refreshing students', refreshTeacherStudents, 'Live student data refreshed.')}>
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

      <section className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
        <AppCard
          eyebrow="Cohort view"
          title="Students ready for weekly review"
          description="Reusable tables keep academic detail scan-friendly for tutors, admins, and parent support teams."
        >
          <DataTable columns={studentColumns} rowKey="name" rows={studentRows} />
        </AppCard>

        <AppCard
          eyebrow="Learning principles"
          title="AI interventions and assignments"
          description="Generate a teacher action with AI, save assignments in MongoDB, and notify enrolled students."
        >
          <div className="mb-4 flex flex-wrap gap-3">
            <Button
              disabled={isWorking || !workspace.courses[0]?._id}
              icon={Sparkles}
              onClick={() =>
                runAction(
                  'Creating AI assignment',
                  async () => {
                    const course = workspace.courses[0]
                    const result = await api.ai.teacherTools({
                      task: `Create a homework assignment for ${course.title}`,
                      subject: course.category || course.title,
                    })
                    await api.assignments.create({
                      course: course._id,
                      title: `${course.title} AI Assignment`,
                      description: result.data?.generatedText || result.data?.output || result.output || `Practice task for ${course.title}`,
                      totalMarks: 20,
                      dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
                    })
                    await refreshTeacherStudents()
                  },
                  'AI assignment saved in database and students notified.',
                )
              }
            >
              Generate AI assignment
            </Button>
            <span className="self-center text-sm text-muted">
              {workspace.assignments.length} saved assignments
            </span>
          </div>
          {aiNote ? (
            <div className="mb-4 rounded-xl border border-line bg-soft/70 px-4 py-3 text-sm leading-6 text-muted-strong">
              {aiNote}
            </div>
          ) : null}
          <div className="space-y-4">
            {learningPrinciples.map((item) => (
              <div
                key={item.title}
                className="rounded-[24px] border border-line bg-soft/70 p-5"
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-panel text-brand-700 shadow-sm">
                    {item.icon === 'graduation' ? (
                      <GraduationCap className="h-5 w-5" />
                    ) : (
                      <Sparkles className="h-5 w-5" />
                    )}
                  </span>
                  <h3 className="font-display text-xl text-ink">{item.title}</h3>
                </div>
                <p className="mt-3 text-sm leading-6 text-muted">
                  {item.description}
                </p>
                <button
                  type="button"
                  disabled={isWorking}
                  onClick={() => runPrincipleAction(item)}
                  className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-brand-700 disabled:opacity-50"
                >
                  <ArrowUpRight className="h-4 w-4" />
                  {item.cta}
                </button>
              </div>
            ))}
          </div>
        </AppCard>
      </section>

      <section className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
        <AppCard
          eyebrow="Student support"
          title="Advisor notes at a glance"
          description="Reusable cards help surface intervention status, family communication, and teaching alignment without backend wiring."
        >
          <div className="grid gap-4 md:grid-cols-3">
            <div className="rounded-[24px] border border-line bg-panel p-5">
              <UsersRound className="h-8 w-8 text-brand-700" />
              <p className="mt-4 font-display text-3xl text-ink">
                {dashboard.studentMilestones.length}
              </p>
              <p className="mt-2 text-sm text-muted">Students in active milestone tracking</p>
            </div>
            <div className="rounded-[24px] border border-line bg-panel p-5">
              <GraduationCap className="h-8 w-8 text-brand-700" />
              <p className="mt-4 font-display text-3xl text-ink">3</p>
              <p className="mt-2 text-sm text-muted">Subject pathways represented in the sample workspace</p>
            </div>
            <div className="rounded-[24px] border border-line bg-panel p-5">
              <Sparkles className="h-8 w-8 text-accent-500" />
              <p className="mt-4 font-display text-3xl text-ink">Weekly</p>
              <p className="mt-2 text-sm text-muted">Parent reporting cadence ready for future automations</p>
            </div>
          </div>
        </AppCard>

        <AppCard
          eyebrow="Tutor alignment"
          title="Teaching bench connected to learner outcomes"
          description="The same tutor card component can support roster browsing, coaching reviews, and family matching flows."
        >
          <TutorSpotlight tutors={dashboard.tutors} />
        </AppCard>
      </section>
    </div>
  )
}

export default StudentsPage
