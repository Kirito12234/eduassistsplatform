import { BookOpen, Search } from 'lucide-react'
import { useDeferredValue, useState } from 'react'
import { Link } from 'react-router-dom'

import AppCard from '../../components/ui/AppCard.jsx'
import Button from '../../components/ui/Button.jsx'
import Input from '../../components/ui/Input.jsx'
import { courseCatalog } from '../../data/publicSite.js'

const courseImages = ['/course-math.svg', '/course-science.svg', '/course-writing.svg', '/course-coding.svg']

function CoursesPage() {
  const [query, setQuery] = useState('')
  const deferredQuery = useDeferredValue(query)

  const filteredCourses = courseCatalog.filter((course) => {
    const search = deferredQuery.trim().toLowerCase()

    if (!search) {
      return true
    }

    return (
      course.title.toLowerCase().includes(search) ||
      course.subject.toLowerCase().includes(search) ||
      course.teacher.toLowerCase().includes(search) ||
      course.tags.some((tag) => tag.includes(search))
    )
  })

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-10 sm:px-6 sm:py-16">
      <div className="space-y-6">
        <span className="academic-chip">Courses</span>
        <h1 className="max-w-4xl font-display text-4xl text-ink sm:text-5xl">
          Mock course offerings for home tuition, hybrid learning, and online academic coaching.
        </h1>
        <p className="max-w-3xl text-base leading-8 text-muted sm:text-lg">
          Browse a sample catalog designed to show how EduAssist can present course discovery before a learner enters the dashboard experience.
        </p>
      </div>

      <section className="mt-10">
        <AppCard
          eyebrow="Search catalog"
          title="Find the right course fit"
          description="Search by subject, teaching format, teacher, or learning tag."
          actions={
            <Button as={Link} to="/contact" variant="secondary">
              Request course guidance
            </Button>
          }
        >
          <Input
            label="Course search"
            leadingIcon={Search}
            placeholder="Search math, writing, coding, or exam prep"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />

          <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {filteredCourses.map((course, index) => (
              <article
                key={course.id}
                className="rounded-[24px] border border-line bg-panel p-5 shadow-sm"
              >
                <img
                  src={course.imageUrl || courseImages[index % courseImages.length]}
                  alt={course.title}
                  className="mb-4 h-36 w-full rounded-2xl object-cover"
                />
                <div className="flex items-center justify-between gap-3">
                  <span className="rounded-full bg-soft px-3 py-1 text-xs font-semibold text-brand-700">
                    {course.subject}
                  </span>
                  <span className="text-sm font-semibold text-muted-strong">
                    {course.price}
                  </span>
                </div>
                <h3 className="mt-4 font-display text-2xl text-ink">{course.title}</h3>
                <p className="mt-2 text-sm text-muted">
                  {course.teacher} - {course.level}
                </p>
                <p className="mt-3 text-sm leading-6 text-muted">{course.summary}</p>
                <div className="mt-4 flex flex-wrap gap-2 text-xs text-muted-strong">
                  <span className="rounded-full bg-soft px-3 py-1">{course.format}</span>
                  <span className="rounded-full bg-soft px-3 py-1">{course.duration}</span>
                </div>
                <div className="mt-5 flex items-center gap-2 text-sm font-semibold text-brand-700">
                  <BookOpen className="h-4 w-4" />
                  Enrollment available after student login
                </div>
              </article>
            ))}
          </div>
        </AppCard>
      </section>
    </div>
  )
}

export default CoursesPage
