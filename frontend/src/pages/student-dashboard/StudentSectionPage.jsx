import {
  Bell,
  BookOpenCheck,
  Bot,
  BrainCircuit,
  CalendarDays,
  CheckCircle2,
  CreditCard,
  FileText,
  RefreshCw,
  Search,
  Sparkles,
  Star,
  Upload,
  UsersRound,
} from 'lucide-react'
import { useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'

import AppCard from '../../components/ui/AppCard.jsx'
import Button from '../../components/ui/Button.jsx'
import DataTable from '../../components/ui/DataTable.jsx'
import Input from '../../components/ui/Input.jsx'
import api from '../../services/apiService.js'
import { getStoredSession } from '../../services/authService.js'
import {
  createBookingFromTeacher,
  loadStudentWorkspace,
  mapBooking,
  mapCourse,
  mapDocument,
  mapNotification,
  mapPayment,
  mapReview,
  mapTeacher,
} from '../../services/studentWorkspaceService.js'
import {
  studentAiAssistantPrompts,
  studentAnalytics,
  studentDashboardNavigation,
  studentProfileSettings,
  studentRecommendedCourses,
} from '../../data/studentDashboard.js'

const apiOrigin = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api').replace('/api', '')
const fallbackCourseImages = [
  '/course-math.svg',
  '/course-science.svg',
  '/course-writing.svg',
  '/course-coding.svg',
]

const paymentMethods = [
  { value: 'visa_card', label: 'Visa card' },
]

const premiumPlans = [
  {
    code: 'free',
    name: 'Free',
    price: 0,
    cadence: 'month',
    badge: 'Start',
    description: 'Basic access for trying study tools and course discovery.',
    features: ['Limited AI chat', 'Course discovery', 'Basic notifications'],
  },
  {
    code: 'plus',
    name: 'Plus',
    price: 20,
    cadence: 'month',
    badge: 'Popular',
    description: 'More AI help for daily study, revision, and homework support.',
    features: ['Expanded AI chat', 'Saved study plans', 'More quiz and flashcard generation'],
  },
  {
    code: 'pro',
    name: 'Pro',
    price: 200,
    cadence: 'month',
    badge: 'Maximum',
    description: 'Highest-capacity learning support for intensive exam prep.',
    features: ['Maximum AI study usage', 'Priority tutor workflow support', 'Advanced course and lesson generation'],
  },
]

const yearlyPrice = (monthlyPrice) => monthlyPrice * 10
const planPrice = (plan, cadence) => cadence === 'year' ? yearlyPrice(plan.price) : plan.price

const paymentMethodLabel = (value) =>
  paymentMethods.find((method) => method.value === value)?.label || value || 'Visa card'

function assetUrl(path) {
  if (!path) return ''
  return path.startsWith('http') ? path : `${apiOrigin}${path}`
}

function courseImage(course, index = 0) {
  return course.imageUrl ? assetUrl(course.imageUrl) : fallbackCourseImages[index % fallbackCourseImages.length]
}

function imageFromAiAnswer(answer = '') {
  return answer.match(/Image:\s*(\/uploads\/\S+|https?:\/\/\S+)/i)?.[1] || ''
}

function aiCourseCardData(item = {}, index = 0) {
  const output = item.output || item.data || {}
  const sections = courseChapterSections(output)
  const lessonCount = sections.reduce((total, chapter) => total + chapter.lessons.length, 0)
  const subject = output.subject || item.title?.replace(/\s*Course$/i, '') || 'Personalized study'
  const grade = output.grade ? `Grade ${output.grade}` : output.level?.split(',')?.[0] || 'Student level'
  const format = output.level?.split(',')?.[2]?.trim() || output.preferredFormat || 'AI guided'
  const title = output.title || item.title || `${subject} Course`
  const summary =
    output.generatedText ||
    output.goal ||
    sections.find((chapter) => chapter.outcome)?.outcome ||
    `Start a ${subject} roadmap with ${lessonCount || 'guided'} AI lessons and progress checkpoints.`

  return {
    title,
    subject,
    grade,
    format,
    summary,
    lessonCount,
    chapterCount: sections.length,
    match: `${Math.max(76, 94 - index * 3)}% match`,
  }
}

function courseChapterSections(output = {}) {
  const chapters = Array.isArray(output.chapters) ? output.chapters : []
  const modules = Array.isArray(output.modules) ? output.modules : []
  const promptModules = modules.filter((module) => module.addedFromPrompt)

  if (chapters.length) {
    return [
      ...chapters.map((chapter, chapterIndex) => ({
        title: chapter.title || `Chapter ${chapterIndex + 1}`,
        outcome: chapter.outcome,
        type: chapter.type,
        chapterNumber: chapterIndex + 1,
        lessons: (chapter.lessons || []).map((lesson, lessonIndex) => ({
          title: lesson.title,
          chapterTitle: chapter.title,
          chapterNumber: chapterIndex + 1,
          lessonNumber: lessonIndex + 1,
          lessonType: lesson.type || (output.language === 'ne' ? 'पाठ' : 'Lesson'),
          outcome: lesson.answer || chapter.outcome,
          activities: output.language === 'ne'
            ? ['पाठ पढ्नुहोस्', 'उत्तर बुझ्नुहोस्', 'अभ्यास गर्नुहोस्']
            : ['Read chapter', 'Study lesson', 'Write answer', 'Practice question'],
          example: lesson.answer,
          practiceQuestions: [
            output.language === 'ne'
              ? `${lesson.title} बाट एउटा प्रश्न बनाऊ।`
              : `Create one question from ${lesson.title}.`,
            output.language === 'ne'
              ? `${chapter.title} को मुख्य कुरा लेख।`
              : `Write the main idea of ${chapter.title}.`,
          ],
          solutions: [lesson.answer],
        })),
      })),
      ...(promptModules.length ? [{
        title: output.language === 'ne' ? 'Prompt बाट थपिएको सामग्री' : 'Prompt-added content',
        outcome: output.language === 'ne'
          ? 'तपाईंले सोधेको prompt अनुसार थपिएका उत्तर, कविता, कथा, अभ्यास वा पाठ।'
          : 'Answers, poems, stories, practice, or lessons added from your prompts.',
        type: 'prompt',
        chapterNumber: chapters.length + 1,
        lessons: promptModules.map((module, index) => ({
          ...module,
          chapterNumber: chapters.length + 1,
          lessonNumber: index + 1,
          lessonType: module.lessonType || module.responseType || (output.language === 'ne' ? 'उत्तर' : 'Response'),
        })),
      }] : []),
    ]
  }

  const grouped = modules.reduce((sections, module, index) => {
    const chapterNumber = module.chapterNumber || 1
    if (!sections[chapterNumber]) {
      sections[chapterNumber] = {
        title: module.chapterTitle || `Chapter ${chapterNumber}`,
        outcome: module.outcome,
        type: module.chapterType,
        chapterNumber,
        lessons: [],
      }
    }
    sections[chapterNumber].lessons.push({
      ...module,
      lessonNumber: module.lessonNumber || sections[chapterNumber].lessons.length + 1 || index + 1,
      lessonType: module.lessonType || 'Lesson',
    })
    return sections
  }, {})

  return Object.values(grouped)
}

function StudentSectionPage({ sectionKey }) {
  const { user } = getStoredSession()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const materialInputRef = useRef(null)
  const aiInputRef = useRef(null)
  const section = studentDashboardNavigation.find((item) => item.key === sectionKey)
  const [query, setQuery] = useState(() => searchParams.get('q') || '')
  const deferredQuery = useDeferredValue(query)
  const [workspace, setWorkspace] = useState({
    courses: [],
    teachers: [],
    bookings: [],
    documents: [],
    payments: [],
    notifications: [],
    quizzes: [],
    assignments: [],
    quizResults: [],
    reviews: [],
  })
  const [isLoadingWorkspace, setIsLoadingWorkspace] = useState(true)
  const [actionStatusState, setActionStatusState] = useState({ sectionKey, message: '' })
  const [isWorking, setIsWorking] = useState(false)
  const [aiResult, setAiResult] = useState(null)
  const [aiHistory, setAiHistory] = useState([])
  const [aiArtifacts, setAiArtifacts] = useState([])
  const [activeAiCourse, setActiveAiCourse] = useState(null)
  const [aiLessonPrompt, setAiLessonPrompt] = useState('')
  const [activeQuiz, setActiveQuiz] = useState(null)
  const [quizAnswers, setQuizAnswers] = useState({})
  const [quizResult, setQuizResult] = useState(null)
  const [assignmentDrafts, setAssignmentDrafts] = useState({})
  const [reviewDraft, setReviewDraft] = useState({ courseId: '', rating: '5', comment: '' })
  const [materialCategory, setMaterialCategory] = useState('class-notes')
  const [billingCadence, setBillingCadence] = useState('month')
  const [checkoutPlan, setCheckoutPlan] = useState(null)
  const [checkoutAccepted, setCheckoutAccepted] = useState(false)
  const [checkoutCard, setCheckoutCard] = useState({
    number: '',
    expiry: '',
    cvc: '',
    name: '',
    country: 'Nepal',
    address: '',
  })
  const [courseForm, setCourseForm] = useState({
    topic: '',
    grade: '',
    goal: '',
    hours: '',
    format: '',
  })

  const actionStatus = actionStatusState.sectionKey === sectionKey ? actionStatusState.message : ''
  const setActionStatus = useCallback((message) => setActionStatusState({ sectionKey, message }), [sectionKey])
  const showStatus = (message) => setActionStatus(message)

  useEffect(() => {
    let active = true

    async function loadWorkspace() {
      setIsLoadingWorkspace(true)

      try {
        const [nextWorkspace, quizResult] = await Promise.all([
          loadStudentWorkspace(),
          api.quizzes.list().catch(() => ({ quizzes: [] })),
        ])

        if (active) {
          setWorkspace({ ...nextWorkspace, quizzes: quizResult.quizzes || [] })
          setActionStatus('')
        }
      } catch (error) {
        if (active) {
          setActionStatus(error.response?.data?.message || 'Connect/login to load live student data.')
        }
      } finally {
        if (active) {
          setIsLoadingWorkspace(false)
        }
      }
    }

    void loadWorkspace()

    return () => {
      active = false
    }
  }, [setActionStatus])

  useEffect(() => {
    if (sectionKey !== 'ai-assistant') return
    let active = true

    api.ai.chatHistory()
      .then((result) => {
        if (active) setAiHistory(result.conversations || [])
      })
      .catch(() => {})

    return () => {
      active = false
    }
  }, [sectionKey])

  useEffect(() => {
    if (sectionKey !== 'ai-assistant' || searchParams.get('focus') !== 'chat') return
    const prompt = searchParams.get('q')
    if (prompt) setQuery(prompt)
    window.setTimeout(() => aiInputRef.current?.focus(), 150)
  }, [sectionKey, searchParams])

  useEffect(() => {
    if (sectionKey !== 'ai-course-generator' || !user?._id) return
    let active = true
    api.studentProfiles.me()
      .then((result) => {
        const profile = result.profile
        const preferences = profile?.aiCoursePreferences
        if (active && preferences) {
          setCourseForm({
            topic: preferences.topic || '',
            grade: preferences.grade || profile?.educationLevel || '',
            goal: preferences.goal || '',
            hours: preferences.hoursPerWeek || '',
            format: preferences.preferredFormat || '',
          })
        }
      })
      .catch(() => {})
    return () => { active = false }
  }, [sectionKey, user?._id])

  useEffect(() => {
    let active = true
    api.ai.artifacts()
      .then((result) => {
        if (active) setAiArtifacts(result.artifacts || [])
      })
      .catch(() => {})
    return () => { active = false }
  }, [sectionKey])

  const runAction = async (label, action, successMessage) => {
    setIsWorking(true)
    setActionStatus(`${label}...`)

    try {
      const result = await action()
      setActionStatus(successMessage)
      return result
    } catch (error) {
      const message = error.response?.data?.message || error.message || 'Action failed'
      setActionStatus(message)
      return null
    } finally {
      setIsWorking(false)
    }
  }

  const refreshWorkspace = async () => {
    const [nextWorkspace, quizResult] = await Promise.all([
      loadStudentWorkspace(),
      api.quizzes.list().catch(() => ({ quizzes: [] })),
    ])
    const mergedWorkspace = { ...nextWorkspace, quizzes: quizResult.quizzes || [] }
    setWorkspace(mergedWorkspace)
    return mergedWorkspace
  }

  const askAi = async (question) => {
    const message = question.trim()
    if (message.length < 2) return

    await runAction('Asking AI assistant', async () => {
      const result = await api.ai.chat({ message })
      setAiResult(result)
      setQuery('')
      const history = await api.ai.chatHistory()
      setAiHistory(history.conversations || [])
      return result
    }, 'AI assistant response generated and saved.')
  }

  const refreshAiArtifacts = async () => {
    const result = await api.ai.artifacts()
    setAiArtifacts(result.artifacts || [])
  }

  const generateAiArtifact = async (generator) => {
    const result = await generator()
    setAiResult(result)
    await refreshAiArtifacts()
    return result
  }

  const openAiCourse = (artifactLike) => {
    const artifact = artifactLike?.artifact || artifactLike
    const output = artifact?.output || artifact?.data || {}
    setActiveAiCourse({
      _id: artifact?._id || artifactLike?.artifactId,
      title: artifact?.title || output.title || 'AI generated course',
      provider: artifact?.provider || artifactLike?.provider,
      output,
      createdAt: artifact?.createdAt,
    })
    setAiResult({ provider: artifact?.provider || artifactLike?.provider, data: output, artifactId: artifact?._id || artifactLike?.artifactId })
  }

  const addAiLessonToCourse = async () => {
    const prompt = aiLessonPrompt.trim()
    if (!activeAiCourse?._id || prompt.length < 2) return

    await runAction(
      'Creating AI lesson',
      async () => {
        const result = await api.ai.addCourseLesson(activeAiCourse._id, {
          prompt,
          level: `${courseForm.grade || activeAiCourse.output?.grade || 'grade'}, ${courseForm.hours || 'self-paced'}, ${courseForm.format || 'online'}`,
        })
        setAiLessonPrompt('')
        openAiCourse(result.artifact)
        await refreshAiArtifacts()
      },
      'AI lesson added to your generated course.',
    )
  }

  const artifactsByType = (type) => aiArtifacts.filter((item) => item.type === type)

  const saveCoursePreferences = async () => {
    const payload = {
      subjectsInterested: courseForm.topic.trim() ? [courseForm.topic.trim()] : [],
      educationLevel: courseForm.grade.trim(),
      learningGoals: courseForm.goal.trim(),
      preferredStudyTime: courseForm.hours.trim(),
      aiCoursePreferences: {
        topic: courseForm.topic.trim(),
        grade: courseForm.grade.trim(),
        goal: courseForm.goal.trim(),
        hoursPerWeek: courseForm.hours.trim(),
        preferredFormat: courseForm.format.trim(),
        updatedAt: new Date().toISOString(),
      },
    }
    const result = await api.studentProfiles.create(payload)
    await refreshWorkspace()
    window.dispatchEvent(new Event('eduassist:profile-updated'))
    return result.profile
  }

  const liveCourses = useMemo(() => workspace.courses.map(mapCourse), [workspace.courses])
  const liveTeachers = useMemo(() => workspace.teachers.map(mapTeacher), [workspace.teachers])
  const liveBookings = useMemo(() => workspace.bookings.map(mapBooking), [workspace.bookings])
  const liveDocuments = useMemo(() => workspace.documents.map(mapDocument), [workspace.documents])
  const livePayments = useMemo(() => workspace.payments.map(mapPayment), [workspace.payments])
  const liveNotifications = useMemo(
    () => workspace.notifications.map(mapNotification),
    [workspace.notifications],
  )
  const liveReviews = useMemo(() => workspace.reviews.map(mapReview), [workspace.reviews])
  const liveQuizzes = useMemo(
    () =>
      workspace.quizzes.map((quiz) => ({
        id: quiz._id,
        title: quiz.title,
        subject: quiz.course?.category || quiz.course?.title || 'AI quiz',
        score: `${quiz.totalMarks || quiz.questions?.length || 0} marks`,
        questions: quiz.questions?.length || 0,
        difficulty: quiz.description || 'Teacher saved practice',
        nextStep: 'Attempt this live quiz and save your result.',
        raw: quiz,
      })),
    [workspace.quizzes],
  )

  const availableCourses = liveCourses.length ? liveCourses : studentRecommendedCourses
  const availableTeachers = liveTeachers
  const availableBookings = liveBookings
  const availableUploads = liveDocuments
  const availablePayments = livePayments
  const availableNotifications = liveNotifications
  const availableQuizzes = liveQuizzes
  const availableAssignments = workspace.assignments || []
  const availableReviews = liveReviews
  const enrolledCourses = useMemo(
    () => liveCourses.filter((course) =>
      course.raw?.enrolledStudents?.some((student) => String(student?._id || student) === String(user?._id)),
    ),
    [liveCourses, user?._id],
  )
  const acceptedOnlineTeacherIds = useMemo(
    () => new Set(
      liveBookings
        .filter((booking) => booking.status === 'accepted' && booking.raw?.mode === 'online')
        .map((booking) => String(booking.raw?.teacher?._id || booking.raw?.teacher || '')),
    ),
    [liveBookings],
  )

  const StatusMessage = () =>
    isLoadingWorkspace ? (
      <div className="rounded-xl border border-line bg-soft/70 px-4 py-3 text-sm font-medium text-muted-strong">
        Loading live student workspace data...
      </div>
    ) : actionStatus ? (
      <div className="rounded-xl border border-line bg-soft/70 px-4 py-3 text-sm font-medium text-muted-strong">
        {actionStatus}
      </div>
    ) : null

  const AiProviderBadge = () => null

  const bookingColumns = [
    { key: 'student', header: 'Student' },
    { key: 'subject', header: 'Subject' },
    { key: 'tutor', header: 'Tutor' },
    { key: 'date', header: 'Date' },
    { key: 'time', header: 'Time' },
    {
      key: 'status',
      header: 'Status',
      render: (row) => (
        <span className="rounded-full bg-soft px-3 py-1 text-xs font-semibold text-brand-700">
          {row.status}
        </span>
      ),
    },
    { key: 'goal', header: 'Goal' },
  ]

  const uploadColumns = [
    { key: 'file', header: 'File' },
    { key: 'type', header: 'Type' },
    { key: 'uploadedOn', header: 'Uploaded' },
    {
      key: 'status',
      header: 'Status',
      render: (row) => (
        <span className="rounded-full bg-soft px-3 py-1 text-xs font-semibold text-brand-700">
          {row.status}
        </span>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (row) => (
        <div className="flex flex-wrap gap-2">
          <Button disabled={isWorking || !row.raw?._id || !row.canSummarize} size="sm" variant="secondary" onClick={() => runAction('Generating content summary', () => summarizeMaterial(row), `Summary generated and saved for ${row.file}.`)}>
            Summarize
          </Button>
          <Button
            disabled={isWorking || !row.raw?._id}
            size="sm"
            variant="ghost"
            onClick={() => runAction('Deleting material', async () => {
              await api.documents.delete(row.raw._id)
              await refreshWorkspace()
            }, 'Material deleted.')}
          >
            Delete
          </Button>
        </div>
      ),
    },
  ]

  const openQuiz = (quiz) => {
    const rawQuestions = quiz.raw?.questions || quiz.questionsData || []
    setActiveQuiz({ ...quiz, questionsData: rawQuestions })
    setQuizAnswers({})
    setQuizResult(null)
    setActionStatus(`Quiz opened: ${quiz.title}`)
  }

  const refreshTests = () => runAction('Refreshing tests', async () => {
    await refreshWorkspace()
    setActiveQuiz(null)
    setQuizAnswers({})
    setQuizResult(null)
  }, 'Published tests refreshed. New teacher quizzes are ready to open.')

  const submitQuiz = async () => {
    if (!activeQuiz) return
    const questions = activeQuiz.questionsData || []
    if (Object.keys(quizAnswers).length < questions.length) {
      showStatus(`Answer all ${questions.length} questions before submitting.`)
      return
    }

    const answers = questions.map((question, index) => ({ questionIndex: index, answer: quizAnswers[index] }))
    if (activeQuiz.raw?._id) {
      await runAction('Submitting quiz', async () => {
        const response = await api.quizzes.attempt(activeQuiz.raw._id, { answers })
        setQuizResult(response.result)
        await refreshWorkspace()
      }, 'Quiz scored and saved in your result history.')
      return
    }

    if (activeQuiz.artifactId) {
      await runAction('Saving AI quiz result', async () => {
        const response = await api.ai.saveArtifactAttempt(activeQuiz.artifactId, { answers })
        setQuizResult(response.attempt)
        await refreshAiArtifacts()
      }, 'AI quiz score saved to your database history.')
      return
    }

    const score = questions.reduce((total, question, index) => total + (quizAnswers[index] === question.answer ? 1 : 0), 0)
    setQuizResult({ score, totalMarks: questions.length })
    showStatus(`AI practice score: ${score}/${questions.length}.`)
  }

  const uploadSelectedMaterial = async (event) => {
    const file = event.target.files?.[0]
    if (!file) return
    await runAction('Uploading material', async () => {
      const payload = new FormData()
      payload.append('title', file.name)
      payload.append('category', materialCategory)
      payload.append('document', file)
      await api.documents.upload(payload)
      await refreshWorkspace()
    }, `${file.name} uploaded successfully.`)
    event.target.value = ''
  }

  const chooseMaterialUpload = (category) => {
    setMaterialCategory(category)
    window.setTimeout(() => materialInputRef.current?.click(), 0)
  }

  const summarizeMaterial = async (material) => {
    const result = await api.documents.summarize(material.raw._id)
    setAiResult(result)
    await Promise.all([refreshWorkspace(), refreshAiArtifacts()])
    return result
  }

  const paymentColumns = [
    { key: 'item', header: 'Item' },
    { key: 'amount', header: 'Amount' },
    { key: 'method', header: 'Method', render: (row) => paymentMethodLabel(row.raw?.method) },
    { key: 'dueDate', header: 'Due date' },
    {
      key: 'status',
      header: 'Status',
      render: (row) => (
        <span className="rounded-full bg-soft px-3 py-1 text-xs font-semibold text-brand-700">
          {row.status}
        </span>
      ),
    },
  ]

  const filteredCourses = availableCourses.filter((course) => {
    const search = deferredQuery.trim().toLowerCase()

    if (!search) {
      return true
    }

    return (
      course.title.toLowerCase().includes(search) ||
      course.subject.toLowerCase().includes(search) ||
      course.teacher.toLowerCase().includes(search)
    )
  })

  const filteredTeachers = availableTeachers.filter((teacher) => {
    const search = deferredQuery.trim().toLowerCase()

    if (!search) {
      return true
    }

    return (
      teacher.name.toLowerCase().includes(search) ||
      teacher.specialty.toLowerCase().includes(search) ||
      teacher.subjects.some((subject) => subject.toLowerCase().includes(search))
    )
  })

  function renderFindCourses() {
    return (
      <>
        <AppCard
          eyebrow="Find courses"
          title="Search by subject, tutor, or format"
          description="This student page is built around exploration and fit, unlike the teacher dashboard which is centered on delivery and oversight."
        >
          <div className="grid gap-4 lg:grid-cols-[1fr_auto_auto]">
            <Input
              label="Search course catalog"
              leadingIcon={Search}
              placeholder="Search physics, math, essay, or coding"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
            <div className="flex items-end">
              <Button
                disabled={isWorking}
                variant="secondary"
                onClick={() => showStatus(`${filteredCourses.length} courses shortlisted from the current catalog.`)}
              >
                Save shortlist
              </Button>
            </div>
            <div className="flex items-end">
              <Button
                disabled={isWorking}
                icon={RefreshCw}
                variant="ghost"
                onClick={() => runAction('Refreshing course catalog', refreshWorkspace, 'Latest teacher and AI courses loaded.')}
              >
                Refresh
              </Button>
            </div>
          </div>
          <div className="mt-4">
            <StatusMessage />
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {filteredCourses.map((course, index) => {
              const isEnrolled = enrolledCourses.some((item) => item.id === course.id)
              const teacherId = String(course.raw?.teacher?._id || course.raw?.teacher || '')
              const canOpenCourse = isEnrolled || acceptedOnlineTeacherIds.has(teacherId)

              return (
              <article
                key={course.id}
                className="rounded-[24px] border border-line bg-panel p-5 shadow-sm"
              >
                <img
                  src={courseImage(course, index)}
                  alt={course.title}
                  className="mb-4 h-36 w-full rounded-2xl object-cover"
                />
                <div className="flex items-center justify-between gap-3">
                  <div className="flex flex-wrap gap-2">
                    <span className="rounded-full bg-soft px-3 py-1 text-xs font-semibold text-brand-700">
                      {course.subject}
                    </span>
                    <span className="rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700">
                      {course.creationType === 'ai' ? 'AI generated' : 'Teacher created'}
                    </span>
                  </div>
                  <span className="text-sm font-semibold text-muted-strong">
                    {course.match}
                  </span>
                </div>
                <h3 className="mt-4 font-display text-xl text-ink">{course.title}</h3>
                <p className="mt-2 text-sm text-muted">
                  {course.teacher} - {course.format}
                </p>
                <p className="mt-3 text-sm leading-6 text-muted">{course.summary}</p>
                <div className="mt-4 flex flex-wrap gap-2 text-xs text-muted-strong">
                  <span className="rounded-full bg-soft px-3 py-1">{course.level}</span>
                  <span className="rounded-full bg-soft px-3 py-1">{course.duration}</span>
                  <span className="rounded-full bg-soft px-3 py-1">{course.difficulty}</span>
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  <Button
                    as={canOpenCourse ? Link : 'button'}
                    to={canOpenCourse ? `/student-dashboard/course/${course.id}` : undefined}
                    disabled={!canOpenCourse}
                    size="sm"
                    variant="secondary"
                  >
                    {canOpenCourse ? 'View course' : 'Teacher approval needed'}
                  </Button>
                  <Button
                    disabled={isWorking || !course.raw?._id || isEnrolled || !acceptedOnlineTeacherIds.has(teacherId)}
                    size="sm"
                    onClick={() =>
                      runAction(
                        'Enrolling',
                        async () => {
                          await api.courses.enroll(course.raw._id)
                          await refreshWorkspace()
                        },
                        `Enrolled in ${course.title}.`,
                      )
                    }
                  >
                    {isEnrolled ? 'Enrolled' : 'Enroll'}
                  </Button>
                  <Button
                    disabled={isWorking}
                    size="sm"
                    variant="secondary"
                    onClick={() =>
                      runAction(
                        'Generating course preview',
                        async () => {
                          const result = await api.ai.courseGenerator({
                            topic: course.title,
                            level: course.level,
                          })
                          setAiResult(result)
                        },
                        `AI generated a study path for ${course.title}.`,
                      )
                    }
                  >
                    AI preview
                  </Button>
                </div>
              </article>
              )
            })}
          </div>
          {!filteredCourses.length ? (
            <div className="mt-6 rounded-[24px] border border-line bg-soft/70 p-5 text-sm text-muted">
              No courses match “{query}”. Try a subject such as Math, Science, English, or Coding.
            </div>
          ) : null}
          {aiResult?.data?.modules ? (
            <div className="mt-6 rounded-[24px] border border-line bg-soft/70 p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="font-display text-xl text-ink">{aiResult.data.title}</h3>
                <AiProviderBadge />
              </div>
              {aiResult.data.generatedText ? (
                <p className="mt-3 text-sm leading-6 text-muted">{aiResult.data.generatedText}</p>
              ) : null}
              <div className="mt-3 grid gap-3 md:grid-cols-2">
                {aiResult.data.modules.map((module) => (
                  <div key={module.title} className="rounded-xl bg-panel p-4">
                    <p className="font-semibold text-ink">{module.title}</p>
                    <p className="mt-2 text-sm leading-6 text-muted">{module.outcome}</p>
                  </div>
                ))}
              </div>
            </div>
          ) : null}
        </AppCard>
      </>
    )
  }

  function renderFindTeachers() {
    return (
      <AppCard
        eyebrow="Find teachers"
        title="Explore tutors who match your pace and subject needs"
        description="Teacher discovery here is student-first: match fit, explanation style, and availability are prioritized over operational data."
      >
        <div className="grid gap-4 lg:grid-cols-[1fr_auto]">
          <Input
            label="Search teachers"
            leadingIcon={UsersRound}
            placeholder="Search science, math, writing, or mentor"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
          <div className="flex items-end">
            <Button
              disabled={isWorking}
              variant="secondary"
              onClick={() => showStatus(`${filteredTeachers.length} teachers ready to compare.`)}
            >
              Compare teachers
            </Button>
          </div>
        </div>
        <div className="mt-4">
          <StatusMessage />
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filteredTeachers.map((teacher) => (
            <article
              key={teacher.id}
              className="rounded-[24px] border border-line bg-panel p-5 shadow-sm"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-soft text-lg font-bold text-brand-700">
                    {teacher.avatarUrl ? (
                      <img src={assetUrl(teacher.avatarUrl)} alt={teacher.name} className="h-full w-full object-cover" />
                    ) : (
                      teacher.name?.slice(0, 1) || 'T'
                    )}
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted">
                      {teacher.specialty}
                    </p>
                    <h3 className="mt-3 font-display text-xl text-ink">{teacher.name}</h3>
                  </div>
                </div>
                <span className="rounded-full bg-soft px-3 py-1 text-xs font-semibold text-brand-700">
                  {teacher.match}
                </span>
              </div>

              <p className="mt-3 text-sm leading-6 text-muted">{teacher.summary}</p>
              <p className="mt-3 text-sm text-muted-strong">Style: {teacher.style}</p>
              <p className="mt-2 text-sm text-muted">Availability: {teacher.availability}</p>

              <div className="mt-4 flex flex-wrap gap-2 text-xs text-muted-strong">
                {teacher.subjects.map((subject) => (
                  <span key={subject} className="rounded-full bg-soft px-3 py-1">
                    {subject}
                  </span>
                ))}
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                <Button
                  disabled={isWorking || !teacher.userId}
                  size="sm"
                  onClick={() =>
                    runAction(
                      'Booking teacher',
                        async () => {
                          await createBookingFromTeacher(teacher, teacher.subjects[0])
                          await refreshWorkspace()
                          window.dispatchEvent(new Event('eduassist:bookings-updated'))
                      },
                      `Booking request sent to ${teacher.name}.`,
                    )
                  }
                >
                  Book session
                </Button>
                <Button
                  disabled={isWorking}
                  size="sm"
                  variant="secondary"
                  onClick={() =>
                    runAction(
                      'Asking AI',
                      async () => {
                        const result = await api.ai.chat({
                          message: `How should I prepare for ${teacher.subjects.join(', ')} with ${teacher.name}?`,
                        })
                        setAiResult(result)
                      },
                      `AI prepared questions for ${teacher.name}.`,
                    )
                  }
                >
                  Prep questions
                </Button>
              </div>
            </article>
          ))}
        </div>
        {!filteredTeachers.length ? (
          <div className="mt-6 rounded-[24px] border border-dashed border-line bg-soft/60 p-6 text-center">
            <UsersRound className="mx-auto h-8 w-8 text-brand-700" />
            <p className="mt-4 font-semibold text-ink">No signed-up teachers found</p>
            <p className="mt-2 text-sm text-muted">
              Teacher accounts from MongoDB will appear here after they register and create a teacher profile.
            </p>
          </div>
        ) : null}
        {aiResult?.data?.reply ? (
          <div className="mt-6 rounded-[24px] border border-line bg-soft/70 p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="font-display text-xl text-ink">AI preparation</h3>
              <AiProviderBadge />
            </div>
            <p className="mt-3 text-sm leading-6 text-muted">
              {aiResult.data.generatedText || aiResult.data.reply}
            </p>
          </div>
        ) : null}
      </AppCard>
    )
  }

  function renderMyCourses() {
    return (
      <div className="space-y-6">
        <AppCard
          eyebrow="My courses"
          title="Track progress and keep your next study step visible"
          description="Course cards in the learner hub focus on completion, next modules, and revision cues."
        >
          <div className="grid gap-4">
            {enrolledCourses.map((course, index) => (
              <div
                key={course.id}
                className="rounded-[24px] border border-line bg-panel p-5 shadow-sm"
              >
                <img
                  src={courseImage(course, index)}
                  alt={course.title}
                  className="mb-4 h-40 w-full rounded-2xl object-cover"
                />
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <h3 className="font-display text-xl text-ink">{course.title}</h3>
                    <p className="mt-1 text-sm text-muted">Tutor: {course.teacher}</p>
                  </div>
                  <span className="rounded-full bg-soft px-3 py-1 text-xs font-semibold text-brand-700">
                    Enrolled
                  </span>
                </div>
                <div className="mt-4 rounded-[20px] bg-soft/70 p-4">
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted">Course focus</p>
                  <p className="mt-2 text-sm leading-6 text-muted">{course.summary}</p>
                </div>
                <Button as={Link} to={`/student-dashboard/course/${course.id}`} className="mt-4" size="sm">
                  Continue studying
                </Button>
              </div>
            ))}
            {!enrolledCourses.length ? (
              <div className="rounded-[24px] border border-dashed border-line bg-soft/40 p-8 text-center">
                <BookOpenCheck className="mx-auto h-9 w-9 text-brand-700" />
                <p className="mt-4 font-semibold text-ink">No enrolled courses yet</p>
                <p className="mt-2 text-sm text-muted">Open a course notification or browse Find Courses to enroll and start studying.</p>
                <Button as={Link} to="/student-dashboard/find-courses" className="mt-4" size="sm">Find courses</Button>
              </div>
            ) : null}
          </div>
        </AppCard>
        <AppCard
          eyebrow="Assignments"
          title="Submit work from your enrolled courses"
          description="Teacher assignments appear automatically after enrollment. Submit once, then wait for teacher feedback."
        >
          <div className="grid gap-4">
            {availableAssignments.map((assignment) => (
              <div key={assignment._id} className="rounded-[24px] border border-line bg-panel p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div><h3 className="font-display text-xl text-ink">{assignment.title}</h3><p className="mt-1 text-sm text-muted">{assignment.course?.title || 'Course assignment'} - {assignment.totalMarks || 0} marks</p></div>
                  <span className="rounded-full bg-soft px-3 py-1 text-xs text-muted-strong">Due {assignment.dueDate ? new Date(assignment.dueDate).toLocaleDateString() : 'No deadline'}</span>
                </div>
                <p className="mt-3 text-sm leading-6 text-muted">{assignment.description}</p>
                <textarea value={assignmentDrafts[assignment._id] || ''} onChange={(event) => setAssignmentDrafts((current) => ({ ...current, [assignment._id]: event.target.value }))} rows="4" placeholder="Write your assignment response" className="mt-4 w-full rounded-xl border border-line bg-soft/40 px-4 py-3 text-sm text-ink outline-none" />
                <Button className="mt-3" size="sm" disabled={isWorking || !(assignmentDrafts[assignment._id] || '').trim()} onClick={() => runAction('Submitting assignment', async () => {
                  await api.assignments.submit(assignment._id, { content: assignmentDrafts[assignment._id] })
                  setAssignmentDrafts((current) => ({ ...current, [assignment._id]: '' }))
                  await refreshWorkspace()
                }, 'Assignment submitted and your teacher was notified.')}>Submit assignment</Button>
              </div>
            ))}
            {!availableAssignments.length ? <p className="text-sm text-muted">No assignments are available for your enrolled courses.</p> : null}
          </div>
        </AppCard>
      </div>
    )
  }

  function renderBookings() {
    return (
      <div className="space-y-6">
        <AppCard
          eyebrow="My bookings"
          title={`${user?.name || 'Student'}'s tutoring bookings`}
          description="Only sessions booked by this signed-in student are shown from the database."
        >
          <div className="space-y-4">
            <StatusMessage />
            {availableBookings.length ? (
              <DataTable columns={bookingColumns} rowKey="id" rows={availableBookings} />
            ) : (
              <div className="rounded-[24px] border border-dashed border-line bg-soft/40 p-8 text-center">
                <CalendarDays className="mx-auto h-9 w-9 text-brand-700" />
                <p className="mt-4 font-semibold text-ink">No bookings yet</p>
                <p className="mt-2 text-sm text-muted">Book a teacher and your session will appear here with your name, tutor, date, and status.</p>
                <Button as={Link} to="/student-dashboard/find-teachers" className="mt-4" size="sm">
                  Find teachers
                </Button>
              </div>
            )}
          </div>
        </AppCard>

        {availableBookings.length ? <AppCard
          eyebrow="Prep checklist"
          title="What to bring into the next session"
          description="Student booking support should reduce stress, not just list appointments."
        >
          <div className="grid gap-4 md:grid-cols-3">
            {[ 
              'Review one topic summary before class starts.',
              'Upload the worksheet you want to discuss.',
              'Write down two questions to ask your tutor.',
            ].map((item) => (
              <div key={item} className="rounded-[24px] border border-line bg-soft/70 p-5">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 text-brand-700" />
                  <p className="text-sm leading-6 text-muted">{item}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-4">
            <Button
              disabled={isWorking || !liveBookings[0]?.raw?._id}
              variant="secondary"
              onClick={() =>
                runAction(
                  'Cancelling booking',
                  async () => {
                    await api.bookings.cancel(liveBookings[0].raw._id)
                    await refreshWorkspace()
                    window.dispatchEvent(new Event('eduassist:bookings-updated'))
                  },
                  'Latest booking was cancelled.',
                )
              }
            >
              Cancel latest live booking
            </Button>
          </div>
        </AppCard> : null}
      </div>
    )
  }

  function renderAiAssistant() {
    const chatItems = aiHistory.slice().reverse()

    return (
      <div className="space-y-6">
        <AppCard
          eyebrow="AI assistant"
          title="Chat with AI tutor"
          description="Ask any study question and get a direct tutoring answer from Gemini when the backend API key is configured."
        >
          {aiHistory.length ? (
            <div className="mb-4 flex justify-end">
              <Button
                disabled={isWorking}
                size="sm"
                variant="ghost"
                onClick={() => runAction('Clearing AI history', async () => {
                  await api.ai.clearChatHistory()
                  setAiHistory([])
                }, 'AI history cleared.')}
              >
                Clear history
              </Button>
            </div>
          ) : null}

          <div className="mb-5 max-h-[32rem] space-y-4 overflow-y-auto rounded-[24px] border border-line bg-soft/50 p-4">
            {chatItems.map((item) => (
              <div key={item._id} className="space-y-3">
                <div className="ml-auto max-w-[86%] rounded-2xl bg-brand-600 px-4 py-3 text-sm leading-6 text-white">
                  {item.question}
                </div>
                <div className="max-w-[92%] rounded-2xl border border-line bg-panel px-4 py-3">
                  <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-muted">
                    <Bot className="h-4 w-4 text-brand-700" />
                    AI tutor
                  </div>
                  <p className="whitespace-pre-wrap text-sm leading-7 text-muted-strong">{item.answer}</p>
                  {imageFromAiAnswer(item.answer) ? (
                    <img
                      src={assetUrl(imageFromAiAnswer(item.answer))}
                      alt={item.question}
                      className="mt-3 max-h-80 w-full rounded-2xl border border-line object-contain"
                    />
                  ) : null}
                </div>
              </div>
            ))}
            {!chatItems.length ? (
              <div className="rounded-2xl border border-line bg-panel p-5">
                <div className="flex items-center gap-3">
                  <Bot className="h-5 w-5 text-brand-700" />
                  <p className="font-semibold text-ink">Ask me anything about your lessons.</p>
                </div>
                <p className="mt-2 text-sm leading-6 text-muted">
                  Try a homework question, exam plan, summary request, or concept explanation.
                </p>
              </div>
            ) : null}
          </div>

          <form className="grid gap-3 md:grid-cols-[1fr_auto]" onSubmit={(event) => { event.preventDefault(); void askAi(query) }}>
            <Input
              inputRef={aiInputRef}
              label="Message AI tutor"
              leadingIcon={Bot}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Ask a question, paste homework, or request an exam plan..."
            />
            <div className="flex items-end"><Button type="submit" disabled={isWorking || query.trim().length < 2}>Ask AI</Button></div>
          </form>

          <div className="mt-4 flex flex-wrap gap-2">
            {studentAiAssistantPrompts.map((prompt) => (
              <button
                key={prompt}
                type="button"
                disabled={isWorking}
                onClick={() => void askAi(prompt)}
                className="rounded-full border border-line bg-panel px-4 py-2 text-left text-xs font-semibold text-muted-strong shadow-sm transition hover:bg-soft"
              >
                {prompt}
              </button>
            ))}
          </div>
          <div className="mt-4">
            <StatusMessage />
          </div>
        </AppCard>
      </div>
    )
  }

  function renderAiCourseGenerator() {
    const activeCourseSections = activeAiCourse ? courseChapterSections(activeAiCourse.output) : []
    const activeLessonCount = activeCourseSections.reduce((total, chapter) => total + chapter.lessons.length, 0)

    return (
      <div className="space-y-6">
        <AppCard
          eyebrow="AI course generator"
          title="Describe what you want to improve"
          description="Generate a personalized roadmap through the protected AI endpoint."
        >
          <div className="grid gap-4 md:grid-cols-2">
            <Input
              label="Target subject"
              placeholder="Nepali, math, science, English"
              value={courseForm.topic}
              onChange={(event) => setCourseForm((form) => ({ ...form, topic: event.target.value }))}
            />
            <Input
              label="Grade / class"
              placeholder="Grade 5, Class 8, Grade 10"
              value={courseForm.grade}
              onChange={(event) => setCourseForm((form) => ({ ...form, grade: event.target.value }))}
            />
            <Input
              label="Goal"
              placeholder="Raise my score before exams"
              value={courseForm.goal}
              onChange={(event) => setCourseForm((form) => ({ ...form, goal: event.target.value }))}
            />
            <Input
              label="Time available per week"
              placeholder="4 hours"
              value={courseForm.hours}
              onChange={(event) => setCourseForm((form) => ({ ...form, hours: event.target.value }))}
            />
            <Input
              label="Preferred format"
              placeholder="Online live or home tuition"
              value={courseForm.format}
              onChange={(event) => setCourseForm((form) => ({ ...form, format: event.target.value }))}
            />
          </div>
          <div className="mt-4 flex gap-3">
            <Button
              disabled={isWorking || !courseForm.topic.trim() || !courseForm.grade.trim() || !courseForm.goal.trim() || !courseForm.hours.trim() || !courseForm.format.trim()}
              icon={Sparkles}
              onClick={() =>
                runAction(
                  'Creating AI course',
                  async () => {
                    await saveCoursePreferences()
                    const result = await generateAiArtifact(() => api.ai.courseGenerator({
                      topic: `${courseForm.topic}: ${courseForm.goal}`,
                      level: `${courseForm.grade}, ${courseForm.hours}, ${courseForm.format}`,
                      grade: courseForm.grade,
                      goal: courseForm.goal,
                      hoursPerWeek: courseForm.hours,
                      preferredFormat: courseForm.format,
                    }))
                    openAiCourse(result)
                  },
                  'AI course created, saved to MongoDB, and opened below.',
                )
              }
            >
              Create AI course
            </Button>
            <Button
              disabled={isWorking || !courseForm.topic.trim() || !courseForm.grade.trim() || !courseForm.goal.trim() || !courseForm.hours.trim() || !courseForm.format.trim()}
              variant="secondary"
              onClick={() => runAction('Saving preferences', saveCoursePreferences, 'Study preferences saved to MongoDB.')}
            >
              Save preferences
            </Button>
          </div>
          <div className="mt-4">
            <StatusMessage />
          </div>
        </AppCard>

        {activeAiCourse ? (
          <AppCard
            eyebrow="Opened AI course"
            title={activeAiCourse.output?.title || activeAiCourse.title}
            description="This AI-created course is saved in MongoDB as your personal roadmap. Add more AI lessons with a prompt."
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <AiProviderBadge />
              <span className="rounded-full bg-soft px-3 py-1 text-xs font-semibold text-muted-strong">
                {activeAiCourse.output?.subject || 'Subject'}
                {activeAiCourse.output?.grade ? ` / Grade ${activeAiCourse.output.grade}` : ''}
                {` / ${activeCourseSections.length} chapters / ${activeLessonCount} lessons`}
              </span>
            </div>
            <div className="mt-5 grid gap-3 md:grid-cols-3">
              <div className="rounded-[20px] border border-line bg-soft/70 p-4">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted">Grade path</p>
                <p className="mt-2 font-semibold text-ink">
                  {activeAiCourse.output?.grade ? `Grade ${activeAiCourse.output.grade}` : 'Grade-wise course'}
                </p>
              </div>
              <div className="rounded-[20px] border border-line bg-soft/70 p-4">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted">Chapters</p>
                <p className="mt-2 font-semibold text-ink">{activeCourseSections.length} available</p>
              </div>
              <div className="rounded-[20px] border border-line bg-soft/70 p-4">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted">Lessons / पाठ</p>
                <p className="mt-2 font-semibold text-ink">{activeLessonCount} open</p>
              </div>
            </div>
            {activeAiCourse.output?.generatedText ? (
              <p className="mt-4 rounded-[24px] border border-line bg-soft/70 p-5 text-sm leading-7 text-muted">
                {activeAiCourse.output.generatedText}
              </p>
            ) : null}

            <div className="mt-5 grid gap-3 md:grid-cols-[1fr_auto] md:items-end">
              <Input
                label="Add AI lesson prompt"
                leadingIcon={Sparkles}
                value={aiLessonPrompt}
                onChange={(event) => setAiLessonPrompt(event.target.value)}
                placeholder="Ask for anything: kabita, essay, answer, notes, quiz, diagram explanation..."
              />
              <Button disabled={isWorking || aiLessonPrompt.trim().length < 2} onClick={addAiLessonToCourse}>
                Add AI lesson
              </Button>
            </div>

            <div className="mt-6 grid gap-4">
              {activeCourseSections.map((chapter) => (
                <section key={`${chapter.chapterNumber}-${chapter.title}`} className="rounded-[24px] border border-line bg-panel p-5 shadow-sm">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted">
                        Chapter {chapter.chapterNumber}
                      </p>
                      <h3 className="mt-1 font-display text-2xl text-ink">{chapter.title}</h3>
                      {chapter.outcome ? <p className="mt-2 text-sm leading-7 text-muted-strong">{chapter.outcome}</p> : null}
                    </div>
                    {chapter.type ? (
                      <span className="rounded-full bg-soft px-3 py-1 text-xs font-semibold text-muted-strong">{chapter.type}</span>
                    ) : null}
                  </div>

                  <div className="mt-5 grid gap-4">
                    {chapter.lessons.map((module, index) => (
                      <article key={`${module.title}-${index}`} className="rounded-[20px] border border-line bg-soft/40 p-4">
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div>
                            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted">
                              Lesson {module.lessonNumber || index + 1}
                            </p>
                            <h4 className="mt-1 font-display text-xl text-ink">{module.title}</h4>
                          </div>
                          <div className="flex flex-wrap gap-2">
                            {module.lessonType ? (
                              <span className="rounded-full bg-panel px-3 py-1 text-xs font-semibold text-muted-strong">{module.lessonType}</span>
                            ) : null}
                            {module.addedFromPrompt ? (
                              <span className="rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700">Added by prompt</span>
                            ) : null}
                          </div>
                        </div>
                        {module.outcome ? <p className="mt-3 text-sm leading-7 text-muted-strong">{module.outcome}</p> : null}
                        {module.activities?.length ? (
                          <div className="mt-4 flex flex-wrap gap-2">
                            {module.activities.map((activity) => (
                              <span key={activity} className="rounded-full bg-panel px-3 py-1 text-xs font-semibold text-muted-strong">{activity}</span>
                            ))}
                          </div>
                        ) : null}
                        {module.example ? (
                          <div className="mt-4 whitespace-pre-wrap rounded-xl bg-panel px-4 py-3 text-sm leading-7 text-muted">
                            <span className="font-semibold text-ink">Answer: </span>{module.example}
                          </div>
                        ) : null}
                        {module.practiceQuestions?.length ? (
                          <div className="mt-4 grid gap-3 md:grid-cols-2">
                            <div className="rounded-xl border border-line bg-panel p-4">
                              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted">Practice</p>
                              <ul className="mt-2 space-y-2 text-sm leading-6 text-muted">
                                {module.practiceQuestions.map((question) => <li key={question}>{question}</li>)}
                              </ul>
                            </div>
                            <div className="rounded-xl border border-line bg-panel p-4">
                              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted">Solutions</p>
                              <ul className="mt-2 space-y-2 text-sm leading-6 text-muted">
                                {(module.solutions || []).map((solution) => <li key={solution}>{solution}</li>)}
                              </ul>
                            </div>
                          </div>
                        ) : null}
                      </article>
                    ))}
                  </div>
                </section>
              ))}
            </div>
          </AppCard>
        ) : null}

        <AppCard
          eyebrow="Saved AI courses"
          title="Your generated study roadmaps"
          description="Course plans generated by this student are loaded from MongoDB."
        >
          <div className="grid gap-4 md:grid-cols-2">
            {artifactsByType('course').map((item, index) => {
              const card = aiCourseCardData(item, index)
              return (
                <article key={item._id} className="rounded-[24px] border border-line bg-panel p-5 shadow-sm">
                  <img
                    src={courseImage({ imageUrl: item.output?.imageUrl }, index)}
                    alt={card.title}
                    className="mb-4 h-36 w-full rounded-2xl object-cover"
                  />
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex flex-wrap gap-2">
                      <span className="rounded-full bg-soft px-3 py-1 text-xs font-semibold text-brand-700">
                        {card.subject}
                      </span>
                      <span className="rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700">
                        AI generated
                      </span>
                    </div>
                    <span className="text-sm font-semibold text-muted-strong">{card.match}</span>
                  </div>
                  <h3 className="mt-4 font-display text-xl text-ink">{card.title}</h3>
                  <p className="mt-2 text-sm text-muted">
                    EduAssist AI - {card.format}
                  </p>
                  <p className="mt-3 line-clamp-3 text-sm leading-6 text-muted">{card.summary}</p>
                  <div className="mt-4 flex flex-wrap gap-2 text-xs text-muted-strong">
                    <span className="rounded-full bg-soft px-3 py-1">{card.grade}</span>
                    <span className="rounded-full bg-soft px-3 py-1">{card.chapterCount || 1} chapters</span>
                    <span className="rounded-full bg-soft px-3 py-1">{card.lessonCount || 1} lessons</span>
                  </div>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <Button size="sm" variant="secondary" onClick={() => openAiCourse(item)}>
                      Open course
                    </Button>
                    <Button
                      size="sm"
                      onClick={() => {
                        const chatPrompt = `Help me study ${card.title}`
                        setQuery(chatPrompt)
                        navigate(`/student-dashboard/ai-assistant?focus=chat&q=${encodeURIComponent(chatPrompt)}`)
                        window.setTimeout(() => aiInputRef.current?.focus(), 100)
                      }}
                    >
                      Ask AI
                    </Button>
                    <Button
                      disabled={isWorking}
                      size="sm"
                      variant="ghost"
                      onClick={() => runAction('Deleting saved plan', async () => {
                        await api.ai.deleteArtifact(item._id)
                        await refreshAiArtifacts()
                        if (aiResult?.artifactId === item._id) setAiResult(null)
                      }, 'Saved AI plan deleted.')}
                    >
                      Delete
                    </Button>
                  </div>
                </article>
              )
            })}
            {!artifactsByType('course').length ? <p className="text-sm text-muted">No saved AI course plans yet.</p> : null}
          </div>
        </AppCard>
      </div>
    )
  }

  function renderUploads() {
    return (
      <div className="space-y-6">
        <AppCard
          eyebrow="Upload materials"
          title="Keep all study files ready for tutoring and review"
          description="A learner dashboard should make notes and worksheets easy to manage without turning the page into a file admin tool."
          actions={
            <>
              <input ref={materialInputRef} type="file" accept="image/jpeg,image/png,image/webp,application/pdf,text/plain,.doc,.docx" className="hidden" onChange={uploadSelectedMaterial} />
              <Button disabled={isWorking} icon={Upload} onClick={() => materialInputRef.current?.click()}>
                Choose and upload file
              </Button>
            </>
          }
        >
          <div className="space-y-4">
            <StatusMessage />
            <DataTable columns={uploadColumns} emptyText="No study materials uploaded yet." rowKey="id" rows={availableUploads} />
          </div>
        </AppCard>

        <AppCard
          eyebrow="Accepted material types"
          title="What students typically upload"
          description="Upload files up to 5 MB. TXT, PDF, and DOCX support content-aware summaries; images and legacy DOC files remain organized in your library."
        >
          <div className="grid gap-4 md:grid-cols-3">
            {[
              { label: 'Class notes', category: 'class-notes' },
              { label: 'Practice worksheets', category: 'practice-worksheet' },
              { label: 'Essay drafts', category: 'essay-draft' },
            ].map((item) => (
              <button key={item.category} type="button" disabled={isWorking} onClick={() => chooseMaterialUpload(item.category)} className="rounded-[24px] border border-line bg-soft/70 p-5 text-left transition hover:border-brand-300 hover:bg-brand-50/30">
                <div className="flex items-center gap-3">
                  <Upload className="h-5 w-5 text-brand-700" />
                  <p className="font-semibold text-ink">Upload {item.label}</p>
                </div>
              </button>
            ))}
          </div>
          <div className="mt-4 flex flex-wrap gap-3">
            <Button
              disabled={isWorking || !availableUploads.some((item) => item.canSummarize)}
              variant="secondary"
              icon={FileText}
              onClick={() =>
                runAction(
                  'Summarizing uploaded material',
                  async () => {
                    const material = availableUploads.find((item) => item.canSummarize)
                    if (!material) throw new Error('Upload a TXT, PDF, or DOCX file with readable text first.')
                    await summarizeMaterial(material)
                  },
                  'AI summary generated from uploaded file content.',
                )
              }
            >
              Generate summary
            </Button>
          </div>
          {aiResult?.data?.summary || aiResult?.data?.generatedText ? (
            <div className="mt-4 rounded-[24px] border border-line bg-panel p-5">
              <AiProviderBadge />
              <p className="mt-3 text-sm leading-6 text-muted">
                {aiResult.data.generatedText || aiResult.data.summary}
              </p>
            </div>
          ) : null}
          {artifactsByType('summary').length ? (
            <div className="mt-4 grid gap-3">
              {artifactsByType('summary').map((item) => (
                <div key={item._id} className="rounded-[20px] border border-line bg-panel p-4">
                  <p className="font-semibold text-ink">{item.title}</p>
                  <p className="mt-2 text-sm leading-6 text-muted">{item.output?.generatedText || item.output?.summary}</p>
                </div>
              ))}
            </div>
          ) : null}
        </AppCard>
      </div>
    )
  }

  function renderQuizzes() {
    return (
      <AppCard
        eyebrow="Quizzes"
        title="Short practice sessions that build confidence"
        description="Quiz design here is lightweight and student-oriented, focused on outcome feedback and next action."
        actions={
          <Button
            disabled={isWorking}
            icon={Sparkles}
            onClick={() =>
              runAction(
                'Generating quiz',
                async () => {
                  await generateAiArtifact(() => api.ai.quizGenerator({
                    topic: query.trim() || 'general revision',
                  }))
                },
                'AI quiz generated and saved to MongoDB.',
              )
            }
          >
            Generate quiz
          </Button>
        }
      >
        <div className="mb-4">
          <Input label="Quiz request" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Quadratic equations, or quadratic equations 20 questions" />
          <p className="mt-2 text-xs text-muted">No number generates 10 questions. You can request any count from 1 to 100, for example “photosynthesis 20 questions”.</p>
        </div>
        <div className="mb-4 flex flex-wrap gap-3">
          <Button disabled={isWorking} icon={RefreshCw} variant="secondary" onClick={refreshTests}>Refresh tests</Button>
        </div>
        <div className="mb-4">
          <StatusMessage />
        </div>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {availableQuizzes.map((quiz) => (
            <article
              key={quiz.id}
              className="rounded-[24px] border border-line bg-panel p-5 shadow-sm"
            >
              <div className="flex items-center justify-between gap-3">
                <span className="rounded-full bg-soft px-3 py-1 text-xs font-semibold text-brand-700">
                  {quiz.subject}
                </span>
                <span className="rounded-full bg-soft px-3 py-1 text-xs font-semibold text-brand-700">
                  {quiz.score}
                </span>
              </div>
              <h3 className="mt-4 font-display text-xl text-ink">{quiz.title}</h3>
              <p className="mt-2 text-sm text-muted">
                {quiz.questions} questions - {quiz.difficulty}
              </p>
              <div className="mt-4 rounded-[20px] bg-soft/70 p-4">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted">
                  Next step
                </p>
                <p className="mt-2 text-sm leading-6 text-muted-strong">{quiz.nextStep}</p>
              </div>
              <div className="mt-4">
                <Button
                  disabled={isWorking || !quiz.raw?._id}
                  size="sm"
                  onClick={() => openQuiz(quiz)}
                >
                  Open quiz test
                </Button>
              </div>
            </article>
          ))}
          {!availableQuizzes.length && !artifactsByType('quiz').length ? (
            <p className="text-sm text-muted">No quizzes yet. Enter a topic and generate your first 10-question quiz.</p>
          ) : null}
          {artifactsByType('quiz').map((item) => (
            <article key={item._id} className="rounded-[24px] border border-line bg-panel p-5 shadow-sm">
              <span className="rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700">Saved AI quiz</span>
              <h3 className="mt-4 font-display text-xl text-ink">{item.title}</h3>
              <p className="mt-2 text-sm text-muted">{item.output?.questions?.length || 0} generated questions</p>
              <p className="mt-2 text-xs text-muted">{item.attempts?.length || 0} saved attempt(s)</p>
              <Button className="mt-4" size="sm" onClick={() => openQuiz({ id: item._id, artifactId: item._id, title: item.title, subject: item.input?.topic || 'AI practice', questions: item.output?.questions?.length || 0, questionsData: item.output?.questions || [] })}>Take saved quiz</Button>
            </article>
          ))}
        </div>
        {aiResult?.data?.questions ? (
          <div className="mt-6 rounded-[24px] border border-line bg-soft/70 p-5">
            <div className="flex flex-wrap items-center justify-between gap-3"><AiProviderBadge /><Button size="sm" onClick={() => openQuiz({ id: aiResult.artifactId || 'ai-practice', artifactId: aiResult.artifactId, title: `${aiResult.data.topic || 'Revision'} AI Practice`, subject: aiResult.data.topic || 'AI practice', questions: aiResult.data.questions.length, questionsData: aiResult.data.questions })}>Take generated quiz</Button></div>
          </div>
        ) : null}

        {activeQuiz ? (
          <div className="mt-6 space-y-4 rounded-[24px] border border-line bg-panel p-5">
            <div className="flex flex-wrap items-center justify-between gap-3"><div><p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-700">Active test</p><h3 className="mt-2 font-display text-2xl text-ink">{activeQuiz.title}</h3></div>{quizResult ? <span className="rounded-full bg-brand-50 px-4 py-2 text-sm font-semibold text-brand-700">Score: {quizResult.score}/{quizResult.totalMarks}</span> : null}</div>
            {(activeQuiz.questionsData || []).map((question, index) => {
              const correctAnswer = question.correctAnswer || question.answer
              return (
                <div key={`${question.question}-${index}`} className="rounded-[20px] bg-soft/70 p-5">
                  <p className="font-semibold text-ink">{index + 1}. {question.question}</p>
                  <div className="mt-3 grid gap-2 md:grid-cols-2">
                    {(question.options || []).map((option) => (
                      <button key={option} type="button" disabled={Boolean(quizResult)} onClick={() => setQuizAnswers((current) => ({ ...current, [index]: option }))} className={`rounded-xl border px-4 py-3 text-left text-sm ${quizAnswers[index] === option ? 'border-brand-500 bg-brand-50 text-brand-700' : 'border-line bg-panel text-muted-strong'}`}>{option}</button>
                    ))}
                  </div>
                  {quizResult ? <p className={`mt-3 text-sm font-semibold ${quizAnswers[index] === correctAnswer ? 'text-emerald-700' : 'text-red-700'}`}>{quizAnswers[index] === correctAnswer ? 'Correct' : `Correct answer: ${correctAnswer}`}</p> : null}
                </div>
              )
            })}
            <div className="flex flex-wrap gap-3"><Button disabled={isWorking || Boolean(quizResult)} onClick={submitQuiz}>Submit answers</Button><Button variant="secondary" onClick={() => { setQuizAnswers({}); setQuizResult(null) }}>Reset test</Button></div>
          </div>
        ) : null}
      </AppCard>
    )
  }

  function renderFlashcards() {
    return (
      <AppCard
        eyebrow="Flashcards and summaries"
        title="Revision tools built for short study blocks"
        description="Student revision surfaces keep content compact, visual, and quick to revisit."
        actions={
          <Button
            disabled={isWorking || !query.trim()}
            icon={Sparkles}
            onClick={() =>
              runAction(
                'Generating flashcards',
                async () => {
                  await generateAiArtifact(() => api.ai.flashcardGenerator({
                    topic: deferredQuery,
                  }))
                },
                'AI flashcards generated and saved to MongoDB.',
              )
            }
          >
            Generate flashcards
          </Button>
        }
      >
        <div className="mb-4">
          <Input label="Flashcard request" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Newton's laws, or Newton's laws 20 cards" />
          <p className="mt-2 text-xs text-muted">Enter a topic to generate 10 cards by default, or request between 1 and 100 cards.</p>
        </div>
        <div className="mb-4">
          <StatusMessage />
        </div>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {artifactsByType('flashcards').map((deck) => (
            <article
              key={deck._id}
              className="rounded-[24px] border border-line bg-panel p-5 shadow-sm"
            >
              <div className="flex items-center justify-between gap-3">
                <h3 className="font-display text-xl text-ink">{deck.title}</h3>
                <span className="rounded-full bg-soft px-3 py-1 text-xs font-semibold text-brand-700">
                  {deck.output?.flashcards?.length || 0} cards
                </span>
              </div>
              <p className="mt-3 text-sm leading-6 text-muted">{deck.output?.generatedText || `Flashcards for ${deck.input?.topic || 'revision'}`}</p>
              <p className="mt-4 text-sm text-muted-strong">
                Generated: {new Date(deck.createdAt).toLocaleString()}
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <Button size="sm" variant="secondary" onClick={() => setAiResult({ provider: deck.provider, artifactId: deck._id, data: deck.output })}>Open cards</Button>
                <Button disabled={isWorking} size="sm" variant="ghost" onClick={() => runAction('Deleting flashcard deck', async () => { await api.ai.deleteArtifact(deck._id); await refreshAiArtifacts(); if (aiResult?.artifactId === deck._id) setAiResult(null) }, 'Flashcard deck deleted.')}>Delete</Button>
              </div>
            </article>
          ))}
          {!artifactsByType('flashcards').length ? <p className="text-sm text-muted">No saved flashcard decks yet.</p> : null}
        </div>
        {aiResult?.data?.flashcards ? (
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            <div className="md:col-span-2">
              <AiProviderBadge />
              {aiResult.data.generatedText ? (
                <p className="mt-3 rounded-[24px] border border-line bg-soft/70 p-5 text-sm leading-6 text-muted">
                  {aiResult.data.generatedText}
                </p>
              ) : null}
            </div>
            {aiResult.data.flashcards.map((card) => (
              <div key={card.front} className="rounded-[24px] border border-line bg-soft/70 p-5">
                <p className="font-semibold text-ink">{card.front}</p>
                <p className="mt-3 text-sm leading-6 text-muted">{card.back}</p>
              </div>
            ))}
          </div>
        ) : null}
      </AppCard>
    )
  }

  function renderAnalytics() {
    return (
      <div className="space-y-6">
        <AppCard
          eyebrow="Analytics"
          title="Study patterns and subject momentum"
          description="Analytics are student-focused: they show habits, subject progress, and helpful guidance rather than staff reporting."
        >
          <div className="grid gap-6 md:grid-cols-[0.9fr_1.1fr]">
            <div className="space-y-4">
              {studentAnalytics.subjectProgress.map((item) => (
                <div key={item.subject}>
                  <div className="flex items-center justify-between text-sm font-semibold text-muted-strong">
                    <span>{item.subject}</span>
                    <span>{item.progress}%</span>
                  </div>
                  <div className="mt-2 h-2 rounded-full bg-soft">
                    <div
                      className="h-2 rounded-full bg-gradient-to-r from-brand-600 to-accent-500"
                      style={{ width: `${item.progress}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="grid gap-3">
              {studentAnalytics.weeklyHours.map((item) => (
                <div key={item.day}>
                  <div className="flex items-center justify-between text-sm text-muted-strong">
                    <span>{item.day}</span>
                    <span>{item.hours} hrs</span>
                  </div>
                  <div className="mt-2 h-2 rounded-full bg-soft">
                    <div
                      className="h-2 rounded-full bg-gradient-to-r from-brand-600 to-accent-500"
                      style={{ width: `${item.hours * 30}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </AppCard>

        <AppCard
          eyebrow="Insights"
          title="AI study plan from your learning and quiz data"
          description="These notes are sample outputs designed to shape the learner analytics experience."
          actions={
            <Button
              disabled={isWorking}
              icon={Sparkles}
              onClick={() =>
                runAction(
                  'Building study plan',
                  async () => {
                    const performance = workspace.quizResults?.length
                      ? workspace.quizResults.map((item) => `${item.quiz?.title}: ${item.score}/${item.totalMarks}`).join('; ')
                      : 'No quiz attempts yet'
                    await generateAiArtifact(() => api.ai.studyPlanner({
                      goal: `${studentAnalytics.insights.join(' ')}. My quiz performance: ${performance}`,
                      days: 7,
                    }))
                  },
                  'AI study planner created a weekly plan.',
                )
              }
            >
              Build weekly plan
            </Button>
          }
        >
          <div className="mb-4">
            <StatusMessage />
          </div>
          <div className="grid gap-4">
            {studentAnalytics.insights.map((item) => (
              <div key={item} className="rounded-[24px] border border-line bg-soft/70 p-5">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 text-brand-700" />
                  <p className="text-sm leading-6 text-muted">{item}</p>
                </div>
              </div>
            ))}
          </div>
          {aiResult?.data?.plan ? (
            <div className="mt-6 grid gap-3 md:grid-cols-2">
              <div className="md:col-span-2">
                <AiProviderBadge />
                {aiResult.data.generatedText ? (
                  <p className="mt-3 rounded-[24px] border border-line bg-panel p-5 text-sm leading-6 text-muted">
                    {aiResult.data.generatedText}
                  </p>
                ) : null}
              </div>
              {aiResult.data.plan.map((item) => (
                <div key={item.day} className="rounded-xl bg-panel p-4">
                  <p className="font-semibold text-ink">Day {item.day}</p>
                  <p className="mt-2 text-sm leading-6 text-muted">{item.task}</p>
                </div>
              ))}
            </div>
          ) : null}
          {artifactsByType('study-plan').map((savedPlan) => (
            <div key={savedPlan._id} className="mt-6 rounded-[24px] border border-line bg-panel p-5">
              <p className="font-semibold text-ink">Saved plan from {new Date(savedPlan.createdAt).toLocaleDateString()}</p>
              <div className="mt-3 grid gap-3 md:grid-cols-2">
                {(savedPlan.output?.plan || []).map((item) => <div key={item.day} className="rounded-xl bg-soft/70 p-4"><p className="font-semibold text-ink">Day {item.day}</p><p className="mt-2 text-sm text-muted">{item.task}</p></div>)}
              </div>
            </div>
          ))}
        </AppCard>
      </div>
    )
  }

  function renderPayments() {
    const openCheckout = (plan) => {
      if (plan.price === 0) {
        showStatus('Free plan is already available. Choose Plus or Pro to upgrade.')
        return
      }
      setCheckoutPlan(plan)
      setCheckoutAccepted(false)
      setCheckoutCard({
        number: '',
        expiry: '',
        cvc: '',
        name: '',
        country: 'Nepal',
        address: '',
      })
      setActionStatus('')
    }

    const submitCheckout = (event) => {
      event.preventDefault()

      if (!checkoutPlan) return

      const cardNumber = checkoutCard.number.replace(/\D/g, '')
      const cvc = checkoutCard.cvc.replace(/\D/g, '')
      const expiry = checkoutCard.expiry.trim()

      if (cardNumber.length < 12 || !expiry || cvc.length < 3 || !checkoutCard.name.trim() || !checkoutCard.address.trim()) {
        showStatus('Invalid card information. Please enter card number, expiry, CVC, name, and billing address.')
        return
      }

      if (!/^\d{2}\s*\/\s*\d{2}$/.test(expiry)) {
        showStatus('Invalid card expiry. Use MM / YY format.')
        return
      }

      if (cardNumber.endsWith('0000') || cardNumber.endsWith('9995')) {
        showStatus('Payment failed: insufficient balance in this account. Try another card or update your payment method.')
        return
      }

      if (!checkoutAccepted) {
        showStatus('Accept the subscription terms before continuing.')
        return
      }

      const total = planPrice(checkoutPlan, billingCadence)

      runAction(
        `Activating ${checkoutPlan.name}`,
        async () => {
          const created = await api.payments.create({
            plan: {
              code: checkoutPlan.code,
              name: `${checkoutPlan.name} premium plan`,
              cadence: billingCadence,
            },
            amount: total,
            method: 'visa_card',
          })
          await api.payments.confirm(created.payment._id, {
            transactionId: `CARD-${Date.now()}`,
          })
          await refreshWorkspace()
          setCheckoutPlan(null)
        },
        `${checkoutPlan.name} subscription activated.`,
      )
    }

    const checkoutTotal = checkoutPlan ? planPrice(checkoutPlan, billingCadence) : 0
    const cadenceLabel = billingCadence === 'year' ? 'year' : 'month'
    const currentPlanName =
      livePayments.find((payment) => payment.raw?.plan)?.raw?.plan?.name || 'Free learning plan'

    return (
      <div className="space-y-6">
        <AppCard
          eyebrow="Premium plan"
          title="Upgrade your AI learning plan"
          description="Choose a plan, then complete the clean card checkout."
        >
          <div className="space-y-4">
            <StatusMessage />
            <div className="grid gap-3 lg:grid-cols-[minmax(220px,280px)_1fr] lg:items-end">
              <label className="block">
                <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">
                  Billing cycle
                </span>
                <select
                  value={billingCadence}
                  onChange={(event) => setBillingCadence(event.target.value)}
                  className="mt-2 h-12 w-full rounded-xl border border-line bg-panel px-4 text-sm font-semibold text-ink outline-none focus:border-brand-500 focus:ring-4 focus:ring-brand-100/70"
                >
                  <option value="month">Monthly</option>
                  <option value="year">Yearly</option>
                </select>
              </label>
              <p className="rounded-xl border border-line bg-soft/70 px-4 py-3 text-sm text-muted">
                Current plan: {currentPlanName}. Free includes 10 AI actions per month. Plus and Pro unlock unlimited AI until expiry.
              </p>
            </div>

            <div className="grid gap-4 lg:grid-cols-3">
              {premiumPlans.map((plan) => (
                <article key={plan.code} className={`rounded-[24px] border p-5 shadow-sm ${plan.code === 'plus' ? 'border-brand-300 bg-brand-50/40' : 'border-line bg-panel'}`}>
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-700">{plan.badge}</p>
                    {plan.code === 'plus' ? <span className="rounded-full bg-brand-600 px-3 py-1 text-xs font-semibold text-white">Recommended</span> : null}
                  </div>
                  <h3 className="mt-4 font-display text-2xl text-ink">{plan.name}</h3>
                  <div className="mt-3 flex items-end gap-1">
                    <p className="font-display text-4xl text-ink">${planPrice(plan, billingCadence)}</p>
                    <p className="pb-1 text-sm font-semibold text-muted">/{billingCadence}</p>
                  </div>
                  <p className="mt-3 text-sm leading-6 text-muted">{plan.description}</p>
                  <div className="mt-4 space-y-2">
                    {plan.features.map((feature) => (
                      <p key={feature} className="text-sm leading-6 text-muted-strong">- {feature}</p>
                    ))}
                  </div>
                  <Button
                    className="mt-5 w-full"
                    disabled={isWorking || plan.price === 0}
                    variant={plan.code === 'plus' ? 'primary' : 'secondary'}
                    onClick={() => openCheckout(plan)}
                  >
                    {plan.price === 0 ? 'Current free access' : `Upgrade to ${plan.name}`}
                  </Button>
                </article>
              ))}
            </div>

            {checkoutPlan ? (
              <form
                onSubmit={submitCheckout}
                className="overflow-hidden rounded-[28px] border border-line bg-white text-zinc-900 shadow-xl"
              >
                <div className="grid lg:grid-cols-[1fr_1.05fr]">
                  <div className="border-b border-zinc-200 bg-zinc-50 p-6 lg:border-b-0 lg:border-r lg:p-10">
                    <button
                      type="button"
                      onClick={() => setCheckoutPlan(null)}
                      className="mb-8 inline-flex items-center gap-2 text-sm font-semibold text-zinc-600 hover:text-zinc-950"
                    >
                      <span className="text-2xl leading-none">&larr;</span>
                      EduAssist
                    </button>
                    <p className="text-lg text-zinc-600">Subscribe to {checkoutPlan.name} Premium</p>
                    <div className="mt-3 flex items-end gap-3">
                      <p className="font-display text-5xl text-zinc-950">US${checkoutTotal}.00</p>
                      <p className="pb-2 text-lg font-semibold text-zinc-500">per {cadenceLabel}</p>
                    </div>
                    <div className="mt-12 space-y-5 text-sm">
                      <div className="flex items-start justify-between gap-6">
                        <div>
                          <p className="font-semibold text-zinc-950">{checkoutPlan.name} Premium</p>
                          <p className="mt-1 text-zinc-500">Billed {billingCadence === 'year' ? 'yearly' : 'monthly'}</p>
                        </div>
                        <p className="font-semibold text-zinc-950">US${checkoutTotal}.00</p>
                      </div>
                      <div className="border-t border-zinc-200 pt-5">
                        <div className="flex justify-between">
                          <p>Subtotal</p>
                          <p className="font-semibold">US${checkoutTotal}.00</p>
                        </div>
                      </div>
                      <div className="flex justify-between border-t border-zinc-200 pt-5 text-zinc-500">
                        <p>Tax</p>
                        <p>Enter address to calculate</p>
                      </div>
                      <div className="flex justify-between border-t border-zinc-200 pt-5 text-lg font-semibold">
                        <p>Total due today</p>
                        <p>US${checkoutTotal}.00</p>
                      </div>
                    </div>
                  </div>

                  <div className="p-6 lg:p-10">
                    <h3 className="font-display text-2xl text-zinc-800">Contact information</h3>
                    <label className="mt-6 block">
                      <span className="sr-only">Email</span>
                      <input
                        readOnly
                        value={user?.email || ''}
                        placeholder="Email"
                        className="h-14 w-full rounded-xl border border-zinc-300 bg-white px-4 text-base text-zinc-700 shadow-sm outline-none"
                      />
                    </label>

                    <h3 className="mt-9 font-display text-2xl text-zinc-800">Payment method</h3>
                    <div className="mt-5 space-y-5">
                      <label className="block">
                        <span className="mb-2 block text-sm font-semibold text-zinc-600">Card information</span>
                        <div className="overflow-hidden rounded-xl border border-zinc-300 shadow-sm">
                          <div className="flex items-center gap-3 border-b border-zinc-200 bg-white px-4">
                            <CreditCard className="h-5 w-5 text-zinc-400" />
                            <input
                              value={checkoutCard.number}
                              onChange={(event) => setCheckoutCard((card) => ({ ...card, number: event.target.value }))}
                              placeholder="1234 1234 1234 1234"
                              className="h-14 min-w-0 flex-1 bg-transparent text-base outline-none"
                            />
                            <span className="rounded bg-blue-700 px-2 py-1 text-[10px] font-bold text-white">VISA</span>
                            <span className="rounded bg-orange-500 px-2 py-1 text-[10px] font-bold text-white">MC</span>
                          </div>
                          <div className="grid grid-cols-2 divide-x divide-zinc-200">
                            <input
                              value={checkoutCard.expiry}
                              onChange={(event) => setCheckoutCard((card) => ({ ...card, expiry: event.target.value }))}
                              placeholder="MM / YY"
                              className="h-14 px-4 text-base outline-none"
                            />
                            <input
                              value={checkoutCard.cvc}
                              onChange={(event) => setCheckoutCard((card) => ({ ...card, cvc: event.target.value }))}
                              placeholder="CVC"
                              className="h-14 px-4 text-base outline-none"
                            />
                          </div>
                        </div>
                      </label>
                      <label className="block">
                        <span className="mb-2 block text-sm font-semibold text-zinc-600">Cardholder name</span>
                        <input
                          value={checkoutCard.name}
                          onChange={(event) => setCheckoutCard((card) => ({ ...card, name: event.target.value }))}
                          placeholder="Full name on card"
                          className="h-14 w-full rounded-xl border border-zinc-300 bg-white px-4 text-base shadow-sm outline-none"
                        />
                      </label>
                      <label className="block">
                        <span className="mb-2 block text-sm font-semibold text-zinc-600">Billing address</span>
                        <div className="overflow-hidden rounded-xl border border-zinc-300 shadow-sm">
                          <select
                            value={checkoutCard.country}
                            onChange={(event) => setCheckoutCard((card) => ({ ...card, country: event.target.value }))}
                            className="h-14 w-full border-b border-zinc-200 bg-white px-4 text-base outline-none"
                          >
                            <option>Nepal</option>
                            <option>India</option>
                            <option>United States</option>
                          </select>
                          <input
                            value={checkoutCard.address}
                            onChange={(event) => setCheckoutCard((card) => ({ ...card, address: event.target.value }))}
                            placeholder="Address"
                            className="h-14 w-full px-4 text-base outline-none"
                          />
                        </div>
                      </label>
                    </div>

                    <label className="mt-6 flex items-start gap-3 rounded-xl border border-zinc-200 bg-white p-4 shadow-sm">
                      <input type="checkbox" className="mt-1 h-4 w-4 rounded border-zinc-300" />
                      <span>
                        <span className="block font-semibold text-zinc-900">Securely save my information for 1-click checkout</span>
                        <span className="mt-1 block text-sm leading-6 text-zinc-500">Pay faster on EduAssist and wherever your saved checkout is accepted.</span>
                      </span>
                    </label>
                    <label className="mt-5 flex items-start gap-3 text-sm text-zinc-600">
                      <input type="checkbox" className="mt-0.5 h-4 w-4 rounded border-zinc-300" />
                      <span>I'm purchasing as a business</span>
                    </label>
                    <label className="mt-5 flex items-start gap-3 text-sm leading-6 text-zinc-600">
                      <input
                        checked={checkoutAccepted}
                        onChange={(event) => setCheckoutAccepted(event.target.checked)}
                        type="checkbox"
                        className="mt-1 h-4 w-4 rounded border-zinc-300"
                      />
                      <span>
                        You'll be charged the amount and frequency listed above until you cancel. By subscribing, you agree to EduAssist terms and privacy policy.
                      </span>
                    </label>
                    <Button type="submit" disabled={isWorking} className="mt-6 h-12 w-full">
                      Pay US${checkoutTotal}.00
                    </Button>
                  </div>
                </div>
              </form>
            ) : null}

            {availablePayments.length ? (
              <div className="rounded-[24px] border border-line bg-panel p-5">
                <p className="mb-4 text-xs font-semibold uppercase tracking-[0.18em] text-muted">Recent card payments</p>
                <DataTable columns={paymentColumns} rowKey="id" rows={availablePayments} />
              </div>
            ) : null}
          </div>
        </AppCard>
      </div>
    )
  }

  function renderReviews() {
    const reviewableCourses = enrolledCourses
    const selectedReviewCourseId = reviewDraft.courseId || reviewableCourses[0]?.raw?._id || ''

    return (
      <AppCard
        eyebrow="Reviews"
        title="Your saved course feedback"
        description="Only reviews saved in MongoDB are shown here."
      >
        <div className="grid gap-4 md:grid-cols-2">
          {availableReviews.map((review) => (
            <article
              key={review.id}
              className="rounded-[24px] border border-line bg-panel p-5 shadow-sm"
            >
              <div className="flex items-center justify-between gap-3">
                <p className="font-semibold text-ink">{review.target}</p>
                <span className="rounded-full bg-soft px-3 py-1 text-xs font-semibold text-brand-700">
                  {review.rating}
                </span>
              </div>
              <h3 className="mt-3 font-display text-xl text-ink">{review.title}</h3>
              <p className="mt-1 text-xs font-semibold uppercase tracking-[0.16em] text-muted">
                {review.subject}{review.createdAt ? ` / ${review.createdAt}` : ''}
              </p>
              <p className="mt-3 text-sm leading-6 text-muted">{review.summary}</p>
            </article>
          ))}

          {!availableReviews.length ? (
            <div className="rounded-[24px] border border-dashed border-line bg-soft/60 p-6 text-center md:col-span-2">
              <Star className="mx-auto h-8 w-8 text-accent-500" />
              <p className="mt-4 font-semibold text-ink">No database reviews yet</p>
              <p className="mt-2 text-sm text-muted">Submit feedback for an enrolled course and it will appear here from MongoDB.</p>
            </div>
          ) : null}
        </div>
        <div className="mt-4 space-y-4">
          <StatusMessage />
          <div className="rounded-[24px] border border-line bg-soft/70 p-5">
            <div className="grid gap-4 md:grid-cols-[1.2fr_160px]">
              <label className="block">
                <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">Course</span>
                <select
                  value={selectedReviewCourseId}
                  disabled={!reviewableCourses.length}
                  onChange={(event) => setReviewDraft((draft) => ({ ...draft, courseId: event.target.value }))}
                  className="mt-2 h-12 w-full rounded-xl border border-line bg-panel px-4 text-sm font-semibold text-ink outline-none focus:border-brand-500 focus:ring-4 focus:ring-brand-100/70"
                >
                  {!reviewableCourses.length ? <option value="">Enroll in a course first</option> : null}
                  {reviewableCourses.map((course) => (
                    <option key={course.raw._id} value={course.raw._id}>{course.title}</option>
                  ))}
                </select>
              </label>
              <label className="block">
                <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">Rating</span>
                <select
                  value={reviewDraft.rating}
                  onChange={(event) => setReviewDraft((draft) => ({ ...draft, rating: event.target.value }))}
                  className="mt-2 h-12 w-full rounded-xl border border-line bg-panel px-4 text-sm font-semibold text-ink outline-none focus:border-brand-500 focus:ring-4 focus:ring-brand-100/70"
                >
                  {[5, 4, 3, 2, 1].map((rating) => (
                    <option key={rating} value={rating}>{rating} stars</option>
                  ))}
                </select>
              </label>
            </div>
            <textarea
              value={reviewDraft.comment}
              onChange={(event) => setReviewDraft((draft) => ({ ...draft, comment: event.target.value }))}
              rows="4"
              placeholder="Write feedback for this course"
              className="mt-4 w-full rounded-xl border border-line bg-panel px-4 py-3 text-sm text-ink outline-none focus:border-brand-500 focus:ring-4 focus:ring-brand-100/70"
            />
            <Button
              className="mt-4"
              disabled={isWorking || !selectedReviewCourseId || reviewDraft.comment.trim().length < 2}
              icon={Star}
              onClick={() =>
                runAction(
                  'Submitting review',
                  async () => {
                    await api.courses.addReview(selectedReviewCourseId, {
                      rating: Number(reviewDraft.rating),
                      comment: reviewDraft.comment.trim(),
                    })
                    setReviewDraft({ courseId: selectedReviewCourseId, rating: '5', comment: '' })
                    await refreshWorkspace()
                  },
                  'Review saved to MongoDB.',
                )
              }
            >
              Submit review
            </Button>
          </div>
        </div>
      </AppCard>
    )
  }

  function renderNotifications() {
    return (
      <div className="space-y-6">
        <AppCard
          eyebrow="Notifications"
          title="Updates and reminders in one feed"
          description="Student notifications are designed to be encouraging and practical rather than noisy."
        >
          <div className="mb-4">
            <StatusMessage />
          </div>
          <div className="grid gap-4">
            {availableNotifications.map((item) => (
              <div
                key={item.id}
                className="rounded-[24px] border border-line bg-panel p-5 shadow-sm"
              >
                <div className="flex items-center justify-between gap-3">
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-700">
                    {item.type}
                  </p>
                  <p className="text-sm text-muted">{item.time}</p>
                </div>
                <h3 className="mt-3 font-display text-xl text-ink">{item.title}</h3>
                <p className="mt-3 text-sm leading-6 text-muted">{item.message}</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {item.courseId || item.actionUrl ? (
                    <Button
                      as={Link}
                      to={item.actionUrl || `/student-dashboard/course/${item.courseId}`}
                      size="sm"
                      onClick={() => {
                        if (item.raw?._id && !item.isRead) {
                          void api.notifications.read(item.raw._id).finally(() => {
                            window.dispatchEvent(new Event('eduassist:notifications-updated'))
                          })
                        }
                      }}
                    >
                      View course
                    </Button>
                  ) : null}
                  <Button
                    disabled={isWorking || !item.raw?._id}
                    size="sm"
                    variant="secondary"
                    onClick={() =>
                      runAction(
                        'Marking notification read',
                        async () => {
                          await api.notifications.read(item.raw._id)
                          await refreshWorkspace()
                          window.dispatchEvent(new Event('eduassist:notifications-updated'))
                        },
                        'Notification marked as read.',
                      )
                    }
                  >
                    Mark read
                  </Button>
                  <Button
                    disabled={isWorking || !item.raw?._id}
                    size="sm"
                    variant="ghost"
                    onClick={() =>
                      runAction(
                        'Deleting notification',
                        async () => {
                          await api.notifications.delete(item.raw._id)
                          await refreshWorkspace()
                          window.dispatchEvent(new Event('eduassist:notifications-updated'))
                        },
                        'Notification deleted.',
                      )
                    }
                  >
                    Delete
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </AppCard>

        <AppCard
          eyebrow="Reminder settings"
          title="What the student feed is for"
          description="Notifications are meant to guide study rhythm, not overload the learner."
        >
          <div className="grid gap-4 md:grid-cols-3">
            {['Session reminders', 'Quiz nudges', 'AI study prompts'].map((item) => (
              <div key={item} className="rounded-[24px] border border-line bg-soft/70 p-5">
                <div className="flex items-center gap-3">
                  <Bell className="h-5 w-5 text-brand-700" />
                  <p className="font-semibold text-ink">{item}</p>
                </div>
              </div>
            ))}
          </div>
        </AppCard>
      </div>
    )
  }

  function renderProfileSettings() {
    return (
      <div className="space-y-6">
        <AppCard
          eyebrow="Profile settings"
          title="Personalize your learner account"
          description="Profile settings in the student dashboard focus on study preferences, goals, and communication comfort."
          actions={
            <Button
              disabled={isWorking}
              onClick={() =>
                runAction(
                  'Saving profile',
                  async () => {
                    const existing = workspace.courses.length
                    await api.studentProfiles.create({
                      educationLevel: studentProfileSettings.grade,
                      subjectsInterested: studentProfileSettings.interests,
                      learningGoals: studentProfileSettings.studyGoal,
                      location: studentProfileSettings.preferredStudyTime,
                    })
                    return existing
                  },
                  'Student profile saved in MongoDB.',
                )
              }
            >
              Save profile
            </Button>
          }
        >
          <div className="mb-4">
            <StatusMessage />
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <Input label="Full name" value={studentProfileSettings.fullName} readOnly />
            <Input label="Email" value={studentProfileSettings.email} readOnly />
            <Input label="Grade" value={studentProfileSettings.grade} readOnly />
            <Input
              label="Preferred study time"
              value={studentProfileSettings.preferredStudyTime}
              readOnly
            />
          </div>
          <div className="mt-4">
            <label className="block">
              <span className="text-xs font-semibold uppercase tracking-[0.2em] text-muted">
                Study goal
              </span>
              <textarea
                rows="5"
                readOnly
                value={studentProfileSettings.studyGoal}
                className="mt-2 w-full rounded-[24px] border border-line bg-panel px-4 py-3 text-sm text-ink outline-none"
              />
            </label>
          </div>
        </AppCard>

        <AppCard
          eyebrow="Preferences"
          title="Notification and study interests"
          description="These preference chips help define how the student experience can feel personal without backend persistence yet."
        >
          <div className="grid gap-6 md:grid-cols-2">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted">
                Notifications
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {studentProfileSettings.notifications.map((item) => (
                  <span
                    key={item}
                    className="rounded-full bg-soft px-4 py-2 text-sm font-medium text-muted-strong"
                  >
                    {item}
                  </span>
                ))}
              </div>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted">
                Interests
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {studentProfileSettings.interests.map((item) => (
                  <span
                    key={item}
                    className="rounded-full bg-soft px-4 py-2 text-sm font-medium text-muted-strong"
                  >
                    {item}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </AppCard>
      </div>
    )
  }

  function renderContent() {
    switch (sectionKey) {
      case 'find-courses':
        return renderFindCourses()
      case 'find-teachers':
        return renderFindTeachers()
      case 'my-courses':
        return renderMyCourses()
      case 'my-bookings':
        return renderBookings()
      case 'ai-assistant':
        return renderAiAssistant()
      case 'ai-course-generator':
        return renderAiCourseGenerator()
      case 'upload-materials':
        return renderUploads()
      case 'quizzes':
        return renderQuizzes()
      case 'flashcards-summaries':
        return renderFlashcards()
      case 'analytics':
        return renderAnalytics()
      case 'payments':
        return renderPayments()
      case 'reviews':
        return renderReviews()
      case 'notifications':
        return renderNotifications()
      case 'profile-settings':
        return renderProfileSettings()
      default:
        return (
          <AppCard
            eyebrow={section?.eyebrow ?? 'Student section'}
            title={section?.title ?? 'Section unavailable'}
            description={section?.detail ?? 'This student section is not configured yet.'}
          >
            <p className="text-sm leading-6 text-muted">
              This section is not available for the current student account.
            </p>
          </AppCard>
        )
    }
  }

  return <div className="animate-rise-in space-y-6">{renderContent()}</div>
}

export default StudentSectionPage
