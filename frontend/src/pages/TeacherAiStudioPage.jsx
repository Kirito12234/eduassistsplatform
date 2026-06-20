import {
  BookOpenCheck,
  BrainCircuit,
  ClipboardCheck,
  RefreshCw,
  Save,
  Sparkles,
  Target,
} from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'

import AppCard from '../components/ui/AppCard.jsx'
import Button from '../components/ui/Button.jsx'
import Input from '../components/ui/Input.jsx'
import api from '../services/apiService.js'
import { getStoredSession } from '../services/authService.js'

const toolOptions = [
  {
    id: 'lesson',
    label: 'Lesson plan',
    icon: BookOpenCheck,
    description: 'Create a structured lesson with warm-up, guided practice, and assessment.',
  },
  {
    id: 'quiz',
    label: 'Quiz builder',
    icon: ClipboardCheck,
    description: 'Generate answer-keyed questions that can be saved to a course.',
  },
  {
    id: 'intervention',
    label: 'Intervention',
    icon: Target,
    description: 'Turn a learning gap into focused teacher actions and checks.',
  },
  {
    id: 'planner',
    label: 'Study planner',
    icon: BrainCircuit,
    description: 'Build a practical multi-day learner plan for a goal.',
  },
]

const outputText = (result) =>
  result?.data?.generatedText || result?.data?.output || result?.data?.reply || ''

const lessonPlanText = (plan) => plan ? [
  `Objective\n${plan.objective}`,
  `Warm-up\n${plan.warmUp}`,
  `Direct instruction\n${plan.instruction}`,
  `Guided practice\n${plan.guidedPractice}`,
  `Independent practice\n${plan.independentPractice}`,
  `Assessment\n${plan.assessment}`,
  `Differentiation\n${plan.differentiation}`,
].join('\n\n') : ''

const interventionText = (intervention) => intervention ? [
  `Learning gap\n${intervention.learningGap}`,
  `Likely cause\n${intervention.likelyCause}`,
  `Teacher actions\n${intervention.actions.map((item, index) => `${index + 1}. ${item}`).join('\n')}`,
  `Progress checks\n${intervention.progressChecks.map((item) => `- ${item}`).join('\n')}`,
  `Follow-up\n${intervention.followUp}`,
].join('\n\n') : ''

const plannerText = (data) => data?.plan?.length ? [
  ...data.plan.map((day) => `Day ${day.day}: ${day.focus || 'Study'} (${day.durationMinutes || 45} minutes)\n${day.task}\nSuccess check: ${day.successCheck || 'Review completed work.'}`),
  data.review ? `Final review\n${data.review}` : '',
].filter(Boolean).join('\n\n') : ''

function TeacherAiStudioPage() {
  const [searchParams] = useSearchParams()
  const { user } = getStoredSession()
  const [courses, setCourses] = useState([])
  const [tool, setTool] = useState('lesson')
  const [form, setForm] = useState({
    courseId: '',
    subject: 'Mathematics',
    goal: searchParams.get('q') || 'Explain the topic clearly and check student understanding',
    level: 'Grade 10',
    days: 5,
    questions: 5,
  })
  const [result, setResult] = useState(null)
  const [status, setStatus] = useState('')
  const [isWorking, setIsWorking] = useState(false)

  const loadCourses = async () => {
    try {
      const response = await api.courses.list()
      const rows = response.courses || []
      const ownCourses = user?.role === 'teacher'
        ? rows.filter((course) => String(course.teacher?._id || course.teacher) === String(user._id))
        : rows
      setCourses(ownCourses)
      setForm((current) => ({
        ...current,
        courseId: current.courseId || ownCourses[0]?._id || '',
      }))
    } catch (error) {
      setStatus(error.response?.data?.message || 'Courses could not be loaded.')
    }
  }

  useEffect(() => {
    let active = true

    async function loadInitialCourses() {
      try {
        const response = await api.courses.list()
        const rows = response.courses || []
        const ownCourses = user?.role === 'teacher'
          ? rows.filter((course) => String(course.teacher?._id || course.teacher) === String(user._id))
          : rows

        if (active) {
          setCourses(ownCourses)
          setForm((current) => ({
            ...current,
            courseId: current.courseId || ownCourses[0]?._id || '',
          }))
        }
      } catch (error) {
        if (active) setStatus(error.response?.data?.message || 'Courses could not be loaded.')
      }
    }

    void loadInitialCourses()
    return () => {
      active = false
    }
  }, [user?._id, user?.role])

  const selectedCourse = useMemo(
    () => courses.find((course) => course._id === form.courseId),
    [courses, form.courseId],
  )

  const updateForm = (key) => (event) => {
    setForm((current) => ({ ...current, [key]: event.target.value }))
  }

  const generate = async () => {
    setIsWorking(true)
    setStatus('AI and local ML are analyzing the teaching goal...')
    setResult(null)

    try {
      let response
      if (tool === 'quiz') {
        response = await api.ai.quizGenerator({
          topic: `${form.subject}: ${form.goal} (${form.level})`,
          totalQuestions: Number(form.questions) || 5,
        })
      } else if (tool === 'planner') {
        response = await api.ai.studyPlanner({
          goal: `${form.subject} - ${form.goal} for ${form.level}`,
          days: Number(form.days) || 5,
        })
      } else {
        response = await api.ai.teacherTools({
          task: tool === 'lesson'
            ? `Create a complete lesson plan. Goal: ${form.goal}. Learner level: ${form.level}.`
            : `Create a targeted learning intervention. Gap: ${form.goal}. Learner level: ${form.level}.`,
          subject: form.subject,
        })
      }
      setResult(response)
      setStatus(`Generated with ${response.provider || 'Gemini'}. Review before saving or using with students.`)
    } catch (error) {
      setStatus(error.response?.data?.message || error.message || 'AI output could not be generated.')
    } finally {
      setIsWorking(false)
    }
  }

  const saveToCourse = async () => {
    if (!selectedCourse || !result) {
      setStatus('Select one of your courses and generate content first.')
      return
    }

    setIsWorking(true)
    setStatus('Saving generated content...')
    try {
      if (tool === 'quiz') {
        const questions = (result.data?.questions || []).map((question) => ({
          question: question.question,
          options: question.options,
          correctAnswer: question.answer,
          marks: 1,
        }))
        if (!questions.length) throw new Error('Generate quiz questions before saving.')
        await api.quizzes.create({
          course: selectedCourse._id,
          title: `${form.subject} AI Quiz`,
          description: `${form.goal} - generated with ${result.provider}`,
          questions,
        })
        setStatus('AI quiz saved to MongoDB. Enrolled students were notified.')
      } else if (tool === 'intervention') {
        const content = interventionText(result.data?.intervention) || outputText(result) || result.data?.suggestions?.join('\n')
        const dueDate = new Date()
        dueDate.setDate(dueDate.getDate() + 7)
        await api.assignments.create({
          course: selectedCourse._id,
          title: `${form.subject} AI Intervention`,
          description: content,
          dueDate: dueDate.toISOString(),
          totalMarks: 10,
        })
        setStatus('AI intervention saved as an assignment. Enrolled students were notified.')
      } else {
        const content = tool === 'planner'
          ? plannerText(result.data)
          : lessonPlanText(result.data?.lessonPlan) || outputText(result) || result.data?.suggestions?.join('\n')
        const courseDetail = await api.courses.get(selectedCourse._id)
        await api.courses.addLesson(selectedCourse._id, {
          title: `${form.subject} ${tool === 'planner' ? 'Study Plan' : 'AI Lesson'}`,
          content,
          order: (courseDetail.lessons?.length || 0) + 1,
        })
        await loadCourses()
        setStatus('AI content saved as a course lesson. Enrolled students were notified.')
      }
    } catch (error) {
      setStatus(error.response?.data?.message || error.message || 'Generated content could not be saved.')
    } finally {
      setIsWorking(false)
    }
  }

  const localModel = result?.ml?.local

  return (
    <div className="animate-rise-in space-y-6">
      <AppCard
        eyebrow="Teacher AI studio"
        title="Plan, assess, and intervene with AI + local ML"
          description="Gemini generates teaching support for lesson planning, study materials, and student-safe academic workflows."
        actions={
          <Button disabled={isWorking} icon={RefreshCw} variant="secondary" onClick={loadCourses}>
            Refresh courses
          </Button>
        }
      >
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {toolOptions.map((option) => {
            const Icon = option.icon
            const active = option.id === tool
            return (
              <button
                key={option.id}
                type="button"
                onClick={() => {
                  setTool(option.id)
                  setResult(null)
                  setStatus('')
                }}
                className={`rounded-[24px] border p-5 text-left transition ${
                  active ? 'border-brand-500 bg-brand-50 shadow-sm' : 'border-line bg-panel hover:bg-soft'
                }`}
              >
                <Icon className={`h-5 w-5 ${active ? 'text-brand-700' : 'text-muted'}`} />
                <p className="mt-3 font-semibold text-ink">{option.label}</p>
                <p className="mt-2 text-xs leading-5 text-muted">{option.description}</p>
              </button>
            )
          })}
        </div>
      </AppCard>

      <section className="grid gap-6 xl:grid-cols-[0.85fr_1.15fr]">
        <AppCard eyebrow="Teaching context" title="Describe the outcome you need">
          <div className="space-y-4">
            <label className="block">
              <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">Save to course</span>
              <select
                value={form.courseId}
                onChange={updateForm('courseId')}
                className="mt-2 h-12 w-full rounded-xl border border-line bg-panel px-4 text-sm text-ink outline-none"
              >
                <option value="">Choose a course</option>
                {courses.map((course) => <option key={course._id} value={course._id}>{course.title}</option>)}
              </select>
            </label>
            <Input label="Subject" value={form.subject} onChange={updateForm('subject')} />
            <Input label="Learner level" value={form.level} onChange={updateForm('level')} />
            <label className="block">
              <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">Goal or learning gap</span>
              <textarea
                rows="5"
                value={form.goal}
                onChange={updateForm('goal')}
                className="mt-2 w-full rounded-xl border border-line bg-panel px-4 py-3 text-sm text-ink outline-none focus:border-brand-500"
              />
            </label>
            {tool === 'quiz' ? (
              <Input label="Number of questions" type="number" min="1" max="20" value={form.questions} onChange={updateForm('questions')} />
            ) : null}
            {tool === 'planner' ? (
              <Input label="Plan days" type="number" min="1" max="30" value={form.days} onChange={updateForm('days')} />
            ) : null}
            <Button disabled={isWorking || form.goal.trim().length < 5} icon={Sparkles} onClick={generate} className="w-full">
              {isWorking ? 'Working...' : `Generate ${toolOptions.find((item) => item.id === tool)?.label}`}
            </Button>
            {status ? <div className="rounded-xl border border-line bg-soft/70 px-4 py-3 text-sm text-muted-strong">{status}</div> : null}
          </div>
        </AppCard>

        <AppCard
          eyebrow="Generated output"
          title={result ? 'Review before classroom use' : 'Your AI teaching output will appear here'}
          actions={result ? <Button disabled={isWorking || !selectedCourse} icon={Save} onClick={saveToCourse}>Save to course</Button> : null}
        >
          {!result ? (
            <div className="flex min-h-80 flex-col items-center justify-center rounded-[24px] border border-dashed border-line bg-soft/40 p-8 text-center">
              <BrainCircuit className="h-10 w-10 text-brand-600" />
              <p className="mt-4 font-semibold text-ink">Choose a tool and describe a real teaching goal.</p>
              <p className="mt-2 max-w-md text-sm leading-6 text-muted">Generated content stays editable and is only persisted when you explicitly save it.</p>
            </div>
          ) : (
            <div className="space-y-5">
              <div className="flex flex-wrap gap-2">
                <span className="rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700">{result.provider}</span>
                {localModel?.model ? <span className="rounded-full bg-soft px-3 py-1 text-xs text-muted-strong">ML: {localModel.model}</span> : null}
                {localModel?.topMatch ? <span className="rounded-full bg-soft px-3 py-1 text-xs text-muted-strong">Intent: {localModel.topMatch.label} ({Math.round(localModel.topMatch.score * 100)}%)</span> : null}
              </div>

              {outputText(result) ? <p className="whitespace-pre-line rounded-[24px] bg-soft/70 p-5 text-sm leading-7 text-muted-strong">{outputText(result)}</p> : null}

              {result.data?.suggestions?.length ? (
                <div className="grid gap-3">
                  {result.data.suggestions.map((suggestion) => <div key={suggestion} className="rounded-xl border border-line bg-panel p-4 text-sm leading-6 text-muted">{suggestion}</div>)}
                </div>
              ) : null}

              {result.data?.lessonPlan ? (
                <div className="grid gap-3 md:grid-cols-2">
                  {Object.entries(result.data.lessonPlan).map(([key, value]) => (
                    <div key={key} className="rounded-[20px] border border-line bg-panel p-4">
                      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-brand-700">{key.replace(/([A-Z])/g, ' $1')}</p>
                      <p className="mt-2 text-sm leading-6 text-muted-strong">{value}</p>
                    </div>
                  ))}
                </div>
              ) : null}

              {result.data?.intervention ? (
                <div className="space-y-3">
                  <div className="rounded-[20px] border border-line bg-panel p-4"><p className="text-xs font-semibold uppercase tracking-[0.14em] text-brand-700">Learning gap</p><p className="mt-2 text-sm leading-6 text-muted-strong">{result.data.intervention.learningGap}</p><p className="mt-3 text-sm text-muted">Likely cause: {result.data.intervention.likelyCause}</p></div>
                  <div className="rounded-[20px] border border-line bg-panel p-4"><p className="font-semibold text-ink">Targeted teacher actions</p>{result.data.intervention.actions.map((item, index) => <p key={item} className="mt-2 text-sm text-muted-strong">{index + 1}. {item}</p>)}</div>
                  <div className="rounded-[20px] border border-line bg-panel p-4"><p className="font-semibold text-ink">Progress checks</p>{result.data.intervention.progressChecks.map((item) => <p key={item} className="mt-2 text-sm text-muted-strong">- {item}</p>)}<p className="mt-3 text-sm text-muted">Follow-up: {result.data.intervention.followUp}</p></div>
                </div>
              ) : null}

              {result.data?.questions?.length ? (
                <div className="space-y-3">
                  {result.data.questions.map((question, index) => (
                    <div key={`${question.question}-${index}`} className="rounded-[24px] border border-line bg-panel p-5">
                      <p className="font-semibold text-ink">{index + 1}. {question.question}</p>
                      <div className="mt-3 grid gap-2 sm:grid-cols-2">
                        {question.options?.map((option) => <span key={option} className="rounded-xl bg-soft px-3 py-2 text-xs text-muted-strong">{option}</span>)}
                      </div>
                      <p className="mt-3 text-xs font-semibold text-brand-700">Answer: {question.answer}</p>
                      {question.explanation ? <p className="mt-2 text-xs leading-5 text-muted">Explanation: {question.explanation}</p> : null}
                    </div>
                  ))}
                </div>
              ) : null}

              {result.data?.plan?.length ? (
                <div className="grid gap-3 md:grid-cols-2">
                  {result.data.plan.map((day) => <div key={day.day} className="rounded-[24px] border border-line bg-panel p-5"><div className="flex items-center justify-between gap-3"><p className="font-semibold text-ink">Day {day.day}: {day.focus || 'Study'}</p><span className="text-xs text-muted">{day.durationMinutes || 45} min</span></div><p className="mt-2 text-sm leading-6 text-muted">{day.task}</p><p className="mt-3 rounded-xl bg-soft px-3 py-2 text-xs text-muted-strong">Success: {day.successCheck}</p></div>)}
                </div>
              ) : null}
            </div>
          )}
        </AppCard>
      </section>
    </div>
  )
}

export default TeacherAiStudioPage
