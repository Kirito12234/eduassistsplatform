import {
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Eye,
  FilePlus2,
  Paperclip,
  Plus,
  RefreshCw,
  RotateCcw,
  Save,
  Sparkles,
  Upload,
} from 'lucide-react'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'

import AppCard from '../components/ui/AppCard.jsx'
import Button from '../components/ui/Button.jsx'
import DataTable from '../components/ui/DataTable.jsx'
import Input from '../components/ui/Input.jsx'
import api from '../services/apiService.js'
import { getStoredSession } from '../services/authService.js'

const defaultImages = ['/course-math.svg', '/course-science.svg', '/course-writing.svg', '/course-coding.svg']
const apiOrigin = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api').replace(/\/api\/?$/, '')

const resolveImage = (value) => {
  if (!value) return defaultImages[0]
  return value.startsWith('http') || value.startsWith('data:') || value.startsWith('blob:')
    ? value
    : value.startsWith('/uploads/')
      ? `${apiOrigin}${value}`
      : value
}

const resolveAsset = (value) => {
  if (!value) return ''
  return value.startsWith('http') || value.startsWith('data:') || value.startsWith('blob:')
    ? value
    : value.startsWith('/uploads/')
      ? `${apiOrigin}${value}`
      : value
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

function TeacherCoursesPage() {
  const [searchParams] = useSearchParams()
  const { user } = getStoredSession()
  const fileInputRef = useRef(null)
  const [courses, setCourses] = useState([])
  const [quizzes, setQuizzes] = useState([])
  const [status, setStatus] = useState('')
  const [isWorking, setIsWorking] = useState(false)
  const [form, setForm] = useState({
    title: '', description: '', category: '', price: '', imageUrl: defaultImages[0],
  })
  const [quizForm, setQuizForm] = useState({ course: '', topic: searchParams.get('q') || '', totalQuestions: 5 })
  const [selectedCourseDetail, setSelectedCourseDetail] = useState(null)
  const [lessonForm, setLessonForm] = useState({ title: '', content: '', videoUrl: '' })
  const [lessonFiles, setLessonFiles] = useState([])
  const [generatedQuiz, setGeneratedQuiz] = useState(null)
  const [generatedCoursePlan, setGeneratedCoursePlan] = useState(null)
  const [quizAnswers, setQuizAnswers] = useState({})
  const [quizScore, setQuizScore] = useState(null)

  const loadCourses = useCallback(async (showMessage = false) => {
    if (showMessage) setStatus('Refreshing courses and quizzes...')
    const [courseResult, quizResult] = await Promise.all([api.courses.list(), api.quizzes.list()])
    const rows = courseResult.courses || []
    const ownCourses = user?.role === 'teacher'
      ? rows.filter((course) => String(course.teacher?._id || course.teacher) === String(user._id))
      : rows
    setCourses(ownCourses)
    setQuizzes(quizResult.quizzes || [])
    setQuizForm((current) => ({ ...current, course: current.course || ownCourses[0]?._id || '' }))
    if (showMessage) setStatus(`Refreshed ${ownCourses.length} courses and ${(quizResult.quizzes || []).length} quizzes.`)
    return ownCourses
  }, [user?._id, user?.role])

  useEffect(() => {
    let active = true
    async function loadInitialData() {
      try {
        const [courseResult, quizResult] = await Promise.all([api.courses.list(), api.quizzes.list()])
        const rows = courseResult.courses || []
        const ownCourses = user?.role === 'teacher'
          ? rows.filter((course) => String(course.teacher?._id || course.teacher) === String(user._id))
          : rows
        if (active) {
          setCourses(ownCourses)
          setQuizzes(quizResult.quizzes || [])
          setQuizForm((current) => ({ ...current, course: current.course || ownCourses[0]?._id || '' }))
        }
      } catch (error) {
        if (active) setStatus(error.response?.data?.message || 'Courses could not be loaded.')
      }
    }
    void loadInitialData()
    return () => { active = false }
  }, [user?._id, user?.role])

  const selectedCourse = useMemo(
    () => courses.find((course) => course._id === quizForm.course),
    [courses, quizForm.course],
  )

  const buildGeneratedLessons = (modules = []) => modules.map((module, index) => ({
    title: module.title,
    order: index + 1,
    content: [
      `Learning objective\n${module.outcome}`,
      `Lesson activities\n${(module.activities || []).map((item) => `- ${item}`).join('\n')}`,
      module.example ? `Worked example\n${module.example}` : '',
      module.practiceQuestions?.length ? `Practice questions\n${module.practiceQuestions.map((item, questionIndex) => `${questionIndex + 1}. ${item}`).join('\n')}` : '',
      module.solutions?.length ? `Solutions and explanations\n${module.solutions.map((item, solutionIndex) => `${solutionIndex + 1}. ${item}`).join('\n')}` : '',
    ].filter(Boolean).join('\n\n'),
  }))

  const runAction = async (progressMessage, action) => {
    setIsWorking(true)
    setStatus(progressMessage)
    try {
      await action()
    } catch (error) {
      setStatus(error.response?.data?.message || error.message || 'Action failed.')
    } finally {
      setIsWorking(false)
    }
  }

  const openCourse = async (courseId) => {
    const result = await api.courses.get(courseId)
    setSelectedCourseDetail(result)
    setQuizForm((current) => ({ ...current, course: courseId }))
    return result
  }

  const createCourse = async (event) => {
    event.preventDefault()
    await runAction('Creating course...', async () => {
      const generatedLessons = buildGeneratedLessons(generatedCoursePlan?.modules || [])
      const result = await api.courses.create({
        ...form,
        price: Number(form.price) || 0,
        isPublished: true,
        creationType: generatedCoursePlan ? 'ai' : 'teacher',
        lessons: generatedLessons,
      })
      setForm({ title: '', description: '', category: '', price: '', imageUrl: defaultImages[0] })
      setGeneratedCoursePlan(null)
      await loadCourses()
      await openCourse(result.course._id)
      setStatus(`Course created with ${result.lessonsCreated || generatedLessons.length || 1} lessons. Students were notified.`)
    })
  }

  const generateAiCourse = () => runAction('Generating and publishing AI course...', async () => {
    const topic = form.title || form.category || 'Personalized tutoring course'
    const result = await api.ai.courseGenerator({ topic, level: 'school learner' })
    const modules = result.data?.modules || []
    if (!modules.length) throw new Error('AI did not return course lessons.')
    const created = await api.courses.create({
      title: result.data?.title || `${topic} Learning Roadmap`,
      description: result.data?.generatedText || modules.map((module) => `${module.title}: ${module.outcome}`).join('\n'),
      category: form.category || result.data?.matchSignals?.[0] || 'AI Course',
      price: Number(form.price) || 0,
      imageUrl: form.imageUrl || defaultImages[0],
      isPublished: true,
      creationType: 'ai',
      level: 'School learner',
      format: 'AI-guided with teacher support',
      lessons: buildGeneratedLessons(modules),
    })
    setGeneratedCoursePlan(null)
    setForm({ title: '', description: '', category: '', price: '', imageUrl: defaultImages[0] })
    await loadCourses()
    await openCourse(created.course._id)
    setStatus(`AI course published with ${created.lessonsCreated || modules.length} lessons. It is now visible in student Find Courses.`)
  })

  const uploadCourseImage = async (event) => {
    const file = event.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/')) {
      setStatus('Select a JPEG, PNG, or WEBP image.')
      return
    }
    await runAction('Uploading course image...', async () => {
      const payload = new FormData()
      payload.append('file', file)
      const uploaded = await api.uploads.file(payload)
      setForm((current) => ({ ...current, imageUrl: uploaded.path }))
      setStatus('Image uploaded. It will be saved when you create the course.')
    })
    event.target.value = ''
  }

  const generateAiImage = () => runAction('Generating AI course artwork...', async () => {
    const topic = form.title || form.category
    if (!topic.trim()) throw new Error('Enter a course title or subject before generating an image.')
    const result = await api.ai.imageGenerator({
      topic,
      style: 'modern, colorful educational illustration with a premium online learning look',
    })
    setForm((current) => ({ ...current, imageUrl: result.imageUrl }))
    setStatus(`Course artwork generated with ${result.provider} (${result.model}).`)
  })

  const generateQuiz = () => runAction('Generating a topic-specific quiz...', async () => {
    const topic = quizForm.topic.trim() || selectedCourse?.title
    if (!topic) throw new Error('Enter a quiz topic or select a course.')
    const result = await api.ai.quizGenerator({
      topic,
      totalQuestions: Math.max(1, Math.min(20, Number(quizForm.totalQuestions) || 5)),
    })
    const questions = result.data?.questions || []
    if (!questions.length) throw new Error('The AI did not return quiz questions.')
    setGeneratedQuiz({ provider: result.provider, model: result.ml?.local?.model, topic, questions })
    setQuizAnswers({})
    setQuizScore(null)
    setStatus(`Generated ${questions.length} questions about ${topic}. Take the preview test, then save it.`)
  })

  const gradeQuizPreview = () => {
    if (!generatedQuiz) return
    const answered = Object.keys(quizAnswers).length
    if (answered < generatedQuiz.questions.length) {
      setStatus(`Answer all ${generatedQuiz.questions.length} questions before checking the test.`)
      return
    }
    const correct = generatedQuiz.questions.reduce(
      (total, question, index) => total + (quizAnswers[index] === question.answer ? 1 : 0), 0,
    )
    setQuizScore({ correct, total: generatedQuiz.questions.length })
    setStatus(`Quiz preview scored ${correct}/${generatedQuiz.questions.length}. Review explanations or save the quiz.`)
  }

  const resetQuizPreview = () => {
    setQuizAnswers({})
    setQuizScore(null)
    setStatus('Quiz preview reset.')
  }

  const refreshTests = () => runAction('Refreshing courses and tests...', async () => {
    await loadCourses()
    setGeneratedQuiz(null)
    setQuizAnswers({})
    setQuizScore(null)
    setStatus('Courses and published tests refreshed.')
  })

  const saveGeneratedQuiz = () => runAction('Saving quiz to MongoDB...', async () => {
    if (!selectedCourse) throw new Error('Select a course before saving the quiz.')
    if (!generatedQuiz?.questions?.length) throw new Error('Generate a quiz first.')
    await api.quizzes.create({
      course: selectedCourse._id,
      title: `${generatedQuiz.topic} AI Quiz`,
      description: `Topic-specific quiz generated with ${generatedQuiz.provider}`,
      questions: generatedQuiz.questions.map((question) => ({
        question: question.question,
        options: question.options,
        correctAnswer: question.answer,
        marks: 1,
      })),
    })
    await loadCourses()
    setStatus('Quiz saved. Enrolled students can now take it from their Quizzes page.')
  })

  const addManualLesson = (event) => {
    event.preventDefault()
    return runAction('Saving lesson to MongoDB...', async () => {
      if (!selectedCourseDetail?.course?._id) throw new Error('Open a course before adding a lesson.')
      const lessonCount = selectedCourseDetail.lessons?.length || 0
      const attachments = []
      for (const file of lessonFiles) {
        const payload = new FormData()
        payload.append('file', file)
        const uploaded = await api.uploads.file(payload)
        attachments.push({
          name: file.name,
          url: uploaded.path,
          mimetype: uploaded.mimetype || file.type,
          size: uploaded.size || file.size,
        })
      }
      const result = await api.courses.addLesson(selectedCourseDetail.course._id, {
        title: lessonForm.title,
        content: lessonForm.content,
        videoUrl: lessonForm.videoUrl,
        attachments,
        order: lessonCount + 1,
      })
      setLessonForm({ title: '', content: '', videoUrl: '' })
      setLessonFiles([])
      await loadCourses()
      await openCourse(selectedCourseDetail.course._id)
      setStatus(`Lesson "${result.lesson.title}" added and course opened.`)
    })
  }

  const addAiLesson = (course) => runAction('Generating and saving AI lesson...', async () => {
    const result = await api.ai.teacherTools({
      task: `Create a concise lesson plan for ${course.title}`,
      subject: course.category || course.title,
    })
    const saved = await api.courses.addLesson(course._id, {
      title: `${course.title} AI Lesson`,
      content: result.data?.generatedText || result.data?.output || result.output || `Lesson plan for ${course.title}`,
      order: (course.lessons?.length || 0) + 1,
    })
    await loadCourses()
    await openCourse(course._id)
    setStatus(`AI lesson "${saved.lesson.title}" saved and course opened.`)
  })

  const addAiAssignment = (course) => runAction('Generating and saving AI assignment...', async () => {
    const result = await api.ai.teacherTools({
      task: `Create a homework assignment for ${course.title}`,
      subject: course.category || course.title,
    })
    await api.assignments.create({
      course: course._id,
      title: `${course.title} AI Assignment`,
      description: result.data?.generatedText || result.data?.output || result.output || `Practice assignment for ${course.title}`,
      totalMarks: 20,
      dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
    })
    setStatus('AI assignment saved and enrolled students were notified.')
  })

  const deleteCourse = (course) => runAction('Deleting course...', async () => {
    if (!window.confirm(`Delete "${course.title}"? Its lessons and reviews will also be removed.`)) {
      setStatus('Course deletion cancelled.')
      return
    }
    await api.courses.delete(course._id)
    await loadCourses()
    setStatus('Course deleted from MongoDB.')
  })

  const columns = [
    {
      key: 'title', header: 'Course', render: (row) => (
        <div className="flex items-center gap-3">
          <img src={resolveImage(row.imageUrl)} alt={row.title} className="h-14 w-20 rounded-xl object-cover" />
          <div><p className="font-semibold text-ink">{row.title}</p><p className="mt-1 text-xs text-muted">{row.category || 'General'}</p></div>
        </div>
      ),
    },
    { key: 'price', header: 'Price', render: (row) => `Rs. ${row.price || 0}` },
    { key: 'students', header: 'Students', render: (row) => row.enrolledStudents?.length || 0 },
    { key: 'isPublished', header: 'Status', render: (row) => (row.isPublished ? 'Published' : 'Draft') },
    {
      key: 'actions', header: 'Actions', render: (row) => (
        <div className="flex flex-wrap gap-2">
          <Button disabled={isWorking} size="sm" variant="secondary" onClick={() => addAiLesson(row)}>AI lesson</Button>
          <Button disabled={isWorking} size="sm" variant="secondary" onClick={() => runAction('Opening course...', () => openCourse(row._id))}>Open</Button>
          <Button disabled={isWorking} size="sm" variant="secondary" onClick={() => addAiAssignment(row)}>AI assignment</Button>
          <Button disabled={isWorking} size="sm" variant="ghost" onClick={() => deleteCourse(row)}>Delete</Button>
        </div>
      ),
    },
  ]

  return (
    <div className="animate-rise-in space-y-6">
      <AppCard eyebrow="Teacher courses" title="Create course and notify students" description="Build content with AI, upload or generate course artwork, then publish it to MongoDB.">
        <form onSubmit={createCourse} className="grid gap-5 lg:grid-cols-[1.25fr_0.75fr]">
          <div className="grid gap-4 md:grid-cols-2">
            <Input label="Course title" leadingIcon={BookOpen} value={form.title} onChange={(event) => setForm((current) => ({ ...current, title: event.target.value }))} required />
            <Input label="Subject/category" value={form.category} onChange={(event) => setForm((current) => ({ ...current, category: event.target.value }))} required />
            <Input label="Price" type="number" min="0" value={form.price} onChange={(event) => setForm((current) => ({ ...current, price: event.target.value }))} />
            <label className="block">
              <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">Course image</span>
              <span className="mt-2 flex min-h-12 items-center rounded-xl border border-line bg-panel px-3 shadow-sm focus-within:border-brand-500 focus-within:ring-4 focus-within:ring-brand-100/70">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={uploadCourseImage}
                  className="w-full cursor-pointer text-sm text-muted-strong file:mr-4 file:cursor-pointer file:rounded-lg file:border-0 file:bg-brand-50 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-brand-700"
                />
              </span>
              <span className="mt-2 block text-xs text-muted">Choose JPEG, PNG, or WEBP up to 5 MB.</span>
            </label>
            <label className="md:col-span-2">
              <span className="text-xs font-semibold uppercase tracking-[0.2em] text-muted">Description</span>
              <textarea rows="5" value={form.description} onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))} required className="mt-2 w-full rounded-xl border border-line bg-panel px-4 py-3 text-sm text-ink outline-none" />
            </label>
          </div>

          <div className="rounded-[24px] border border-line bg-soft/60 p-4">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted">Course artwork</p>
            <img src={resolveImage(form.imageUrl)} alt="Course preview" className="mt-3 h-52 w-full rounded-2xl border border-line bg-panel object-cover" />
            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              <Button type="button" disabled={isWorking} icon={Upload} variant="secondary" onClick={() => fileInputRef.current?.click()}>Browse image</Button>
              <Button type="button" disabled={isWorking} icon={Sparkles} variant="secondary" onClick={generateAiImage}>Generate AI image</Button>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {defaultImages.map((imageUrl) => (
                <button key={imageUrl} type="button" onClick={() => setForm((current) => ({ ...current, imageUrl }))} className={`overflow-hidden rounded-xl border ${form.imageUrl === imageUrl ? 'border-brand-500' : 'border-line'}`}>
                  <img src={imageUrl} alt="Default course option" className="h-12 w-16 object-cover" />
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap gap-3 lg:col-span-2">
            <Button disabled={isWorking} icon={Plus} type="submit">Create course</Button>
            <Button disabled={isWorking} icon={Sparkles} type="button" variant="secondary" onClick={generateAiCourse}>Generate & publish AI course</Button>
            <Button disabled={isWorking} icon={RefreshCw} type="button" variant="secondary" onClick={refreshTests}>Refresh courses & tests</Button>
          </div>
          {generatedCoursePlan?.modules?.length ? (
            <div className="rounded-[24px] border border-brand-200 bg-brand-50/50 p-5 lg:col-span-2">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div><p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-700">AI lesson plan ready</p><p className="mt-1 text-sm text-muted-strong">These {generatedCoursePlan.modules.length} lessons will be created automatically.</p></div>
                <span className="rounded-full bg-panel px-3 py-1 text-xs font-semibold text-brand-700">{generatedCoursePlan.provider}{generatedCoursePlan.model ? ` / ${generatedCoursePlan.model}` : ''}</span>
              </div>
              <div className="mt-4 grid gap-3 md:grid-cols-3">
                {generatedCoursePlan.modules.map((module, index) => <div key={`${module.title}-${index}`} className="rounded-2xl border border-line bg-panel p-4"><p className="text-xs font-semibold text-muted">Lesson {index + 1}</p><p className="mt-1 font-semibold text-ink">{module.title}</p><p className="mt-2 text-sm leading-6 text-muted">{module.outcome}</p></div>)}
              </div>
            </div>
          ) : null}
        </form>
        {status ? <div className="mt-4 rounded-xl border border-line bg-soft/70 px-4 py-3 text-sm font-medium text-muted-strong">{status}</div> : null}
      </AppCard>

      <AppCard eyebrow="My courses" title="Published courses in MongoDB"><DataTable columns={columns} rowKey="_id" rows={courses} /></AppCard>

      {selectedCourseDetail ? (
        <AppCard
          eyebrow="Course workspace"
          title={selectedCourseDetail.course.title}
          description="Open the course, review lessons, and add new lesson content for students."
        >
          <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
            <div className="space-y-4">
              <img
                src={resolveImage(selectedCourseDetail.course.imageUrl)}
                alt={selectedCourseDetail.course.title}
                className="h-56 w-full rounded-2xl border border-line bg-panel object-cover"
              />
              <div className="grid gap-3 sm:grid-cols-3">
                <div className="rounded-xl border border-line bg-soft/60 px-4 py-3">
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">Lessons</p>
                  <p className="mt-1 text-2xl font-bold text-ink">{selectedCourseDetail.lessons?.length || 0}</p>
                </div>
                <div className="rounded-xl border border-line bg-soft/60 px-4 py-3">
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">Students</p>
                  <p className="mt-1 text-2xl font-bold text-ink">{selectedCourseDetail.course.enrolledStudents?.length || 0}</p>
                </div>
                <div className="rounded-xl border border-line bg-soft/60 px-4 py-3">
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">Price</p>
                  <p className="mt-1 text-2xl font-bold text-ink">Rs. {selectedCourseDetail.course.price || 0}</p>
                </div>
              </div>
              <p className="text-sm leading-7 text-muted-strong">{selectedCourseDetail.course.description}</p>
            </div>

            <div className="space-y-5">
              <form onSubmit={addManualLesson} className="rounded-2xl border border-line bg-soft/50 p-4">
                <div className="grid gap-4 md:grid-cols-2">
                  <Input
                    label="Lesson title"
                    leadingIcon={FilePlus2}
                    value={lessonForm.title}
                    onChange={(event) => setLessonForm((current) => ({ ...current, title: event.target.value }))}
                    required
                  />
                  <Input
                    label="Video URL"
                    value={lessonForm.videoUrl}
                    onChange={(event) => setLessonForm((current) => ({ ...current, videoUrl: event.target.value }))}
                    placeholder="Optional"
                  />
                  <label className="md:col-span-2">
                    <span className="text-xs font-semibold uppercase tracking-[0.2em] text-muted">Lesson content</span>
                    <textarea
                      rows="5"
                      value={lessonForm.content}
                      onChange={(event) => setLessonForm((current) => ({ ...current, content: event.target.value }))}
                      required
                      className="mt-2 w-full rounded-xl border border-line bg-panel px-4 py-3 text-sm text-ink outline-none"
                    />
                  </label>
                  <label className="md:col-span-2">
                    <span className="text-xs font-semibold uppercase tracking-[0.2em] text-muted">Upload photo, video, or file</span>
                    <span className="mt-2 flex min-h-12 items-center rounded-xl border border-line bg-panel px-3 shadow-sm focus-within:border-brand-500 focus-within:ring-4 focus-within:ring-brand-100/70">
                      <input
                        type="file"
                        multiple
                        accept="image/*,video/*,.pdf,.txt,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.zip"
                        onChange={(event) => setLessonFiles(Array.from(event.target.files || []))}
                        className="w-full cursor-pointer text-sm text-muted-strong file:mr-4 file:cursor-pointer file:rounded-lg file:border-0 file:bg-brand-50 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-brand-700"
                      />
                    </span>
                    {lessonFiles.length ? (
                      <div className="mt-3 flex flex-wrap gap-2">
                        {lessonFiles.map((file) => (
                          <span key={`${file.name}-${file.size}`} className="inline-flex items-center gap-2 rounded-xl border border-line bg-panel px-3 py-2 text-xs font-semibold text-muted-strong">
                            <Paperclip className="h-4 w-4" />
                            {file.name} {formatFileSize(file.size)}
                          </span>
                        ))}
                      </div>
                    ) : null}
                  </label>
                </div>
                <div className="mt-4 flex flex-wrap gap-3">
                  <Button disabled={isWorking} icon={Save} type="submit">Add lesson</Button>
                  <Button disabled={isWorking} icon={Sparkles} variant="secondary" onClick={() => addAiLesson(selectedCourseDetail.course)}>Add AI lesson</Button>
                </div>
              </form>

              <div className="space-y-3">
                {(selectedCourseDetail.lessons || []).map((lesson, index) => (
                  <article key={lesson._id} className="rounded-2xl border border-line bg-panel p-4">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">Lesson {lesson.order || index + 1}</p>
                        <h3 className="mt-1 font-display text-xl font-semibold text-ink">{lesson.title}</h3>
                      </div>
                      {lesson.videoUrl ? (
                        <a className="inline-flex h-9 items-center gap-2 rounded-xl border border-line px-3 text-xs font-semibold text-ink" href={lesson.videoUrl} target="_blank" rel="noreferrer">
                          <Eye className="h-4 w-4" />
                          Video
                        </a>
                      ) : null}
                    </div>
                    <p className="mt-3 whitespace-pre-line text-sm leading-7 text-muted-strong">{lesson.content || 'No lesson content added yet.'}</p>
                    {lesson.attachments?.length ? (
                      <div className="mt-4 grid gap-3 md:grid-cols-2">
                        {lesson.attachments.map((attachment) => {
                          const url = resolveAsset(attachment.url)
                          const kind = mediaKind(attachment.mimetype)
                          return (
                            <div key={`${attachment.url}-${attachment.name}`} className="rounded-xl border border-line bg-soft/60 p-3">
                              {kind === 'image' ? (
                                <img src={url} alt={attachment.name || lesson.title} className="h-40 w-full rounded-lg object-cover" />
                              ) : null}
                              {kind === 'video' ? (
                                <video src={url} controls className="h-40 w-full rounded-lg bg-black object-contain" />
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
                  </article>
                ))}
              </div>
            </div>
          </div>
        </AppCard>
      ) : null}

      <AppCard eyebrow="AI quiz workbench" title="Generate, test, and save a quiz by topic" description="Questions are generated from the exact topic. Preview the quiz as a learner before publishing it.">
        <div className="grid gap-4 md:grid-cols-3">
          <label className="block">
            <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">Course</span>
            <select className="mt-2 h-12 w-full rounded-xl border border-line bg-panel px-4 text-sm text-ink outline-none" value={quizForm.course} onChange={(event) => setQuizForm((current) => ({ ...current, course: event.target.value }))}>
              <option value="">Select course</option>
              {courses.map((course) => <option key={course._id} value={course._id}>{course.title}</option>)}
            </select>
          </label>
          <Input label="Exact quiz topic" leadingIcon={ClipboardCheck} value={quizForm.topic} onChange={(event) => setQuizForm((current) => ({ ...current, topic: event.target.value }))} placeholder="e.g. Newton's laws of motion" />
          <Input label="Questions" type="number" min="1" max="20" value={quizForm.totalQuestions} onChange={(event) => setQuizForm((current) => ({ ...current, totalQuestions: event.target.value }))} />
        </div>
        <div className="mt-4 flex flex-wrap gap-3">
          <Button disabled={isWorking} icon={Sparkles} onClick={generateQuiz}>Generate quiz</Button>
          <Button disabled={isWorking} icon={RefreshCw} variant="secondary" onClick={refreshTests}>Refresh tests</Button>
          {generatedQuiz ? <Button disabled={isWorking || !selectedCourse} icon={Save} variant="secondary" onClick={saveGeneratedQuiz}>Save quiz</Button> : null}
        </div>

        {generatedQuiz ? (
          <div className="mt-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-[24px] bg-soft/70 p-5">
              <div><p className="font-display text-xl text-ink">{generatedQuiz.topic}</p><p className="mt-1 text-xs text-muted">{generatedQuiz.provider}{generatedQuiz.model ? ` / ${generatedQuiz.model}` : ''}</p></div>
              {quizScore ? <span className="rounded-full bg-brand-50 px-4 py-2 text-sm font-semibold text-brand-700">Score: {quizScore.correct}/{quizScore.total}</span> : null}
            </div>
            {generatedQuiz.questions.map((question, index) => {
              const selected = quizAnswers[index]
              const isCorrect = quizScore && selected === question.answer
              return (
                <div key={`${question.question}-${index}`} className="rounded-[24px] border border-line bg-panel p-5">
                  <p className="font-semibold text-ink">{index + 1}. {question.question}</p>
                  <div className="mt-4 grid gap-2 md:grid-cols-2">
                    {question.options.map((option) => (
                      <button key={option} type="button" disabled={Boolean(quizScore)} onClick={() => setQuizAnswers((current) => ({ ...current, [index]: option }))} className={`rounded-xl border px-4 py-3 text-left text-sm transition ${selected === option ? 'border-brand-500 bg-brand-50 text-brand-700' : 'border-line bg-soft/50 text-muted-strong'}`}>{option}</button>
                    ))}
                  </div>
                  {quizScore ? (
                    <div className={`mt-4 rounded-xl px-4 py-3 text-sm ${isCorrect ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}`}>
                      <p className="flex items-center gap-2 font-semibold"><CheckCircle2 className="h-4 w-4" />{isCorrect ? 'Correct' : `Correct answer: ${question.answer}`}</p>
                      <p className="mt-1 leading-6">{question.explanation}</p>
                    </div>
                  ) : null}
                </div>
              )
            })}
            <div className="flex flex-wrap gap-3">
              <Button disabled={Boolean(quizScore)} icon={CheckCircle2} onClick={gradeQuizPreview}>Check quiz test</Button>
              <Button icon={RotateCcw} variant="secondary" onClick={resetQuizPreview}>Reset test</Button>
              <Button disabled={isWorking || !selectedCourse} icon={Save} variant="secondary" onClick={saveGeneratedQuiz}>Save for students</Button>
            </div>
          </div>
        ) : null}
      </AppCard>

      <AppCard eyebrow="Saved quizzes" title="Published quizzes available to students">
        <DataTable columns={[
          { key: 'title', header: 'Quiz' },
          { key: 'course', header: 'Course', render: (row) => row.course?.title || 'General' },
          { key: 'questions', header: 'Questions', render: (row) => row.questions?.length || 0 },
          { key: 'totalMarks', header: 'Marks' },
        ]} rowKey="_id" rows={quizzes} />
      </AppCard>
    </div>
  )
}

export default TeacherCoursesPage
