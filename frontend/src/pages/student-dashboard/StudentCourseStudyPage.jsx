import { BookOpenCheck, Bot, CheckCircle2, ChevronLeft, HelpCircle, Paperclip, PlayCircle, Sparkles } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'

import AppCard from '../../components/ui/AppCard.jsx'
import Button from '../../components/ui/Button.jsx'
import Input from '../../components/ui/Input.jsx'
import api from '../../services/apiService.js'
import { getStoredSession } from '../../services/authService.js'

const apiOrigin = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api').replace(/\/api\/?$/, '')

const assetUrl = (path) => {
  if (!path) return '/course-math.svg'
  return path.startsWith('http') ? path : path.startsWith('/uploads/') ? `${apiOrigin}${path}` : path
}

const formatFileSize = (size = 0) => {
  if (!size) return ''
  if (size < 1024 * 1024) return `${Math.round(size / 1024)} KB`
  return `${(size / (1024 * 1024)).toFixed(1)} MB`
}

const mediaKind = (mimetype = '') => {
  if (mimetype.startsWith('image/')) return 'image'
  if (mimetype.startsWith('video/')) return 'video'
  return 'file'
}

function StudentCourseStudyPage() {
  const { id } = useParams()
  const { user } = getStoredSession()
  const [course, setCourse] = useState(null)
  const [lessons, setLessons] = useState([])
  const [completedLessons, setCompletedLessons] = useState([])
  const [activeLesson, setActiveLesson] = useState('')
  const [status, setStatus] = useState('Loading course...')
  const [isWorking, setIsWorking] = useState(false)
  const [lessonQuestion, setLessonQuestion] = useState('')
  const [aiAnswer, setAiAnswer] = useState(null)
  const [practiceQuestions, setPracticeQuestions] = useState([])

  const loadCourse = async () => {
    const result = await api.courses.get(id)
    setCourse(result.course)
    setLessons(result.lessons || [])
    setActiveLesson((current) => current || result.lessons?.[0]?._id || '')
    setStatus('')
  }

  useEffect(() => {
    let active = true
    async function load() {
      try {
        const result = await api.courses.get(id)
        if (!active) return
        setCourse(result.course)
        setLessons(result.lessons || [])
        setActiveLesson(result.lessons?.[0]?._id || '')
        const saved = JSON.parse(window.localStorage.getItem(`eduassist:course-progress:${id}`) || '[]')
        setCompletedLessons(Array.isArray(saved) ? saved : [])
        setStatus('')
      } catch (error) {
        if (active) setStatus(error.response?.data?.message || 'Course could not be loaded.')
      }
    }
    void load()
    return () => { active = false }
  }, [id])

  const enrolled = useMemo(
    () => course?.enrolledStudents?.some((student) => String(student?._id || student) === String(user?._id)),
    [course, user?._id],
  )
  const currentLesson = lessons.find((lesson) => lesson._id === activeLesson)
  const progress = lessons.length ? Math.round((completedLessons.length / lessons.length) * 100) : 0

  const enroll = async () => {
    setIsWorking(true)
    setStatus('Enrolling in course...')
    try {
      await api.courses.enroll(id)
      await loadCourse()
      setStatus('Enrollment confirmed. You can start studying now.')
    } catch (error) {
      setStatus(error.response?.data?.message || 'Enrollment failed.')
    } finally {
      setIsWorking(false)
    }
  }

  const toggleComplete = (lessonId) => {
    const next = completedLessons.includes(lessonId)
      ? completedLessons.filter((item) => item !== lessonId)
      : [...completedLessons, lessonId]
    setCompletedLessons(next)
    window.localStorage.setItem(`eduassist:course-progress:${id}`, JSON.stringify(next))
  }

  const selectLesson = (lessonId) => {
    setActiveLesson(lessonId)
    setAiAnswer(null)
    setPracticeQuestions([])
    setLessonQuestion('')
  }

  const askLessonAi = async (request) => {
    if (!currentLesson || !request.trim()) return
    setIsWorking(true)
    setStatus('AI tutor is preparing a lesson-specific answer...')
    try {
      const result = await api.ai.chat({
        message: [
          `Course: ${course.title}`,
          `Lesson: ${currentLesson.title}`,
          `Lesson material:\n${currentLesson.content || course.description}`,
          `Student request: ${request}`,
          'Answer like a patient expert tutor. Use the lesson context, show steps for problems, explain why each step works, and finish with a short check-for-understanding question.',
        ].join('\n\n'),
      })
      setAiAnswer({
        text: result.data?.generatedText || result.data?.reply || 'The AI tutor did not return an answer.',
        provider: result.provider,
        model: result.ml?.llm?.model || result.ml?.local?.model,
      })
      setStatus('AI lesson answer ready.')
    } catch (error) {
      setStatus(error.response?.data?.message || 'The AI tutor could not answer this question.')
    } finally {
      setIsWorking(false)
    }
  }

  const generateLessonPractice = async () => {
    if (!currentLesson) return
    setIsWorking(true)
    setStatus('Generating lesson questions, answers, and explanations...')
    try {
      const result = await api.ai.quizGenerator({
        topic: `${course.title}: ${currentLesson.title}. Use this lesson material: ${currentLesson.content || course.description}`,
        totalQuestions: 5,
      })
      setPracticeQuestions(result.data?.questions || [])
      setAiAnswer({
        text: 'Five lesson-specific practice questions were generated. Each answer and explanation is shown below for guided study.',
        provider: result.provider,
        model: result.ml?.llm?.model || result.ml?.local?.model,
      })
      setStatus('Practice questions and worked answers are ready.')
    } catch (error) {
      setStatus(error.response?.data?.message || 'Practice questions could not be generated.')
    } finally {
      setIsWorking(false)
    }
  }

  if (!course) {
    return <AppCard eyebrow="Course" title="Loading learning content"><p className="text-sm text-muted">{status}</p></AppCard>
  }

  return (
    <div className="animate-rise-in space-y-6">
      <Link to="/student-dashboard/my-courses" className="inline-flex items-center gap-2 text-sm font-semibold text-brand-700">
        <ChevronLeft className="h-4 w-4" /> Back to my courses
      </Link>

      <AppCard eyebrow={course.category || 'Course'} title={course.title} description={course.description}>
        <div className="grid gap-5 md:grid-cols-[0.72fr_1.28fr]">
          <img src={assetUrl(course.imageUrl)} alt={course.title} className="h-64 w-full rounded-[24px] object-cover" />
          <div>
            <p className="text-sm text-muted">Teacher: {course.teacher?.name || 'Teacher'}</p>
            <p className="mt-2 text-sm text-muted">{lessons.length} lessons</p>
            <div className="mt-5 flex items-center justify-between text-sm font-semibold text-muted-strong"><span>Study progress</span><span>{progress}%</span></div>
            <div className="mt-2 h-3 rounded-full bg-soft"><div className="h-3 rounded-full bg-gradient-to-r from-brand-600 to-accent-500" style={{ width: `${progress}%` }} /></div>
            {!enrolled ? <Button className="mt-5" disabled={isWorking} onClick={enroll}>Enroll and start studying</Button> : <p className="mt-5 inline-flex items-center gap-2 rounded-full bg-emerald-50 px-4 py-2 text-sm font-semibold text-emerald-700"><CheckCircle2 className="h-4 w-4" /> Enrolled</p>}
            {status ? <p className="mt-4 text-sm text-muted-strong">{status}</p> : null}
          </div>
        </div>
      </AppCard>

      {enrolled ? (
        <section className="grid gap-6 xl:grid-cols-[0.72fr_1.28fr]">
          <AppCard eyebrow="Course lessons" title="Choose your next lesson">
            <div className="space-y-3">
              {lessons.map((lesson, index) => (
                <button key={lesson._id} type="button" onClick={() => selectLesson(lesson._id)} className={`w-full rounded-2xl border p-4 text-left ${activeLesson === lesson._id ? 'border-brand-500 bg-brand-50' : 'border-line bg-panel'}`}>
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3"><PlayCircle className="h-5 w-5 text-brand-700" /><div><p className="text-xs text-muted">Lesson {index + 1}</p><p className="font-semibold text-ink">{lesson.title}</p></div></div>
                    {completedLessons.includes(lesson._id) ? <CheckCircle2 className="h-5 w-5 text-emerald-600" /> : null}
                  </div>
                </button>
              ))}
            </div>
          </AppCard>

          <AppCard eyebrow="Study lesson" title={currentLesson?.title || 'Select a lesson'}>
            {currentLesson ? (
              <div>
                <div className="whitespace-pre-line rounded-[24px] bg-soft/70 p-6 text-sm leading-8 text-muted-strong">{currentLesson.content || 'Your teacher will add lesson content soon.'}</div>
                {currentLesson.videoUrl ? <a href={currentLesson.videoUrl} target="_blank" rel="noreferrer" className="mt-4 inline-flex text-sm font-semibold text-brand-700">Open lesson video</a> : null}
                {currentLesson.attachments?.length ? (
                  <div className="mt-4 grid gap-3 md:grid-cols-2">
                    {currentLesson.attachments.map((attachment) => {
                      const url = assetUrl(attachment.url)
                      const kind = mediaKind(attachment.mimetype)
                      return (
                        <div key={`${attachment.url}-${attachment.name}`} className="rounded-2xl border border-line bg-panel p-3">
                          {kind === 'image' ? (
                            <img src={url} alt={attachment.name || currentLesson.title} className="h-48 w-full rounded-xl object-cover" />
                          ) : null}
                          {kind === 'video' ? (
                            <video src={url} controls className="h-48 w-full rounded-xl bg-black object-contain" />
                          ) : null}
                          <a href={url} target="_blank" rel="noreferrer" className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-brand-700">
                            <Paperclip className="h-4 w-4" />
                            {attachment.name || 'Open attachment'} {formatFileSize(attachment.size)}
                          </a>
                        </div>
                      )
                    })}
                  </div>
                ) : null}
                <Button className="mt-5" icon={completedLessons.includes(currentLesson._id) ? CheckCircle2 : BookOpenCheck} variant={completedLessons.includes(currentLesson._id) ? 'secondary' : 'primary'} onClick={() => toggleComplete(currentLesson._id)}>
                  {completedLessons.includes(currentLesson._id) ? 'Mark incomplete' : 'Complete lesson'}
                </Button>
              </div>
            ) : <p className="text-sm text-muted">No lessons are available yet.</p>}
          </AppCard>
        </section>
      ) : null}

      {enrolled && currentLesson ? (
        <AppCard eyebrow="AI lesson tutor" title={`Ask about ${currentLesson.title}`} description="Get lesson-aware explanations, worked solutions, practice questions, and follow-up help.">
          <div className="flex flex-wrap gap-3">
            <Button disabled={isWorking} icon={Sparkles} onClick={() => askLessonAi('Explain this complete lesson in simple language with a worked example.')}>Explain lesson</Button>
            <Button disabled={isWorking} icon={HelpCircle} variant="secondary" onClick={generateLessonPractice}>Generate questions & solutions</Button>
            <Button disabled={isWorking} icon={Bot} variant="secondary" onClick={() => askLessonAi('Create and solve one challenging problem from this lesson. Show every step and explain the final answer.')}>Worked solution</Button>
          </div>
          <div className="mt-5 grid gap-3 md:grid-cols-[1fr_auto] md:items-end">
            <Input label="Ask any question about this lesson" value={lessonQuestion} onChange={(event) => setLessonQuestion(event.target.value)} placeholder="Why does this step work? Show another example..." />
            <Button disabled={isWorking || lessonQuestion.trim().length < 3} icon={Bot} onClick={() => askLessonAi(lessonQuestion)}>Ask AI tutor</Button>
          </div>

          {aiAnswer ? (
            <div className="mt-5 rounded-[24px] border border-line bg-soft/70 p-6">
              <div className="flex flex-wrap items-center justify-between gap-3"><p className="font-semibold text-ink">AI tutor response</p></div>
              <div className="mt-4 whitespace-pre-line text-sm leading-8 text-muted-strong">{aiAnswer.text}</div>
            </div>
          ) : null}

          {practiceQuestions.length ? (
            <div className="mt-5 space-y-4">
              {practiceQuestions.map((question, index) => (
                <article key={`${question.question}-${index}`} className="rounded-[24px] border border-line bg-panel p-5">
                  <p className="font-semibold text-ink">{index + 1}. {question.question}</p>
                  <div className="mt-3 grid gap-2 md:grid-cols-2">{(question.options || []).map((option) => <div key={option} className={`rounded-xl border px-4 py-3 text-sm ${option === question.answer ? 'border-emerald-300 bg-emerald-50 text-emerald-800' : 'border-line bg-soft/50 text-muted-strong'}`}>{option}</div>)}</div>
                  <div className="mt-4 rounded-xl bg-brand-50 px-4 py-3 text-sm text-brand-800"><p className="font-semibold">Answer: {question.answer}</p><p className="mt-1 leading-6">{question.explanation}</p></div>
                </article>
              ))}
            </div>
          ) : null}
        </AppCard>
      ) : null}
    </div>
  )
}

export default StudentCourseStudyPage
