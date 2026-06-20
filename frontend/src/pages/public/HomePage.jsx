import {
  ArrowRight,
  Bot,
  BrainCircuit,
  CheckCircle2,
  GraduationCap,
  Home,
  Search,
  ShieldCheck,
  Sparkles,
  UsersRound,
} from 'lucide-react'
import { useDeferredValue, useState } from 'react'
import { Link } from 'react-router-dom'

import AppCard from '../../components/ui/AppCard.jsx'
import Button from '../../components/ui/Button.jsx'
import Input from '../../components/ui/Input.jsx'
import {
  aiLearningFeatures,
  courseCatalog,
  faqItems,
  heroStats,
  homeTuitionHighlights,
  studentBenefits,
  teacherBenefits,
  teacherProfiles,
  testimonials,
} from '../../data/publicSite.js'

const featureIcons = [Bot, BrainCircuit, ShieldCheck, Sparkles]
const courseImages = ['/course-math.svg', '/course-science.svg', '/course-writing.svg', '/course-coding.svg']

function HomePage() {
  const [courseQuery, setCourseQuery] = useState('')
  const [teacherQuery, setTeacherQuery] = useState('')

  const deferredCourseQuery = useDeferredValue(courseQuery)
  const deferredTeacherQuery = useDeferredValue(teacherQuery)

  const filteredCourses = courseCatalog
    .filter((course) => {
      const query = deferredCourseQuery.trim().toLowerCase()

      if (!query) {
        return true
      }

      return (
        course.title.toLowerCase().includes(query) ||
        course.subject.toLowerCase().includes(query) ||
        course.teacher.toLowerCase().includes(query) ||
        course.tags.some((tag) => tag.includes(query))
      )
    })
    .slice(0, 4)

  const filteredTeachers = teacherProfiles
    .filter((teacher) => {
      const query = deferredTeacherQuery.trim().toLowerCase()

      if (!query) {
        return true
      }

      return (
        teacher.name.toLowerCase().includes(query) ||
        teacher.specialty.toLowerCase().includes(query) ||
        teacher.subjects.some((subject) => subject.toLowerCase().includes(query))
      )
    })
    .slice(0, 4)

  return (
    <div className="pb-10">
      <section className="mx-auto max-w-[1280px] px-4 pb-8 pt-10 sm:px-6 sm:pt-16">
        <div className="grid gap-8 xl:grid-cols-[1.1fr_0.9fr]">
          <div className="space-y-6">
            <span className="academic-chip">EdTech SaaS for home tutoring</span>
            <h1 className="max-w-4xl font-display text-4xl leading-tight text-ink sm:text-6xl">
              Academic coordination that feels calm for families, tutors, and growing learning teams.
            </h1>
            <p className="max-w-2xl text-base leading-8 text-muted sm:text-lg">
              EduAssist HomeTutor combines course discovery, verified tutors, AI-guided learning workflows, and a polished academic dashboard into one modern frontend experience powered by mock data only.
            </p>

            <div className="flex flex-wrap gap-3">
              <Button as={Link} to="/courses">
                Explore courses
              </Button>
              <Button as={Link} to="/contact" variant="secondary">
                Book a consultation
              </Button>
              <Button as={Link} to="/dashboard" variant="ghost" icon={ArrowRight}>
                Preview dashboard
              </Button>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              {heroStats.map((item) => (
                <div
                  key={item.label}
                  className="rounded-[24px] border border-line bg-panel p-5 shadow-sm"
                >
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted">
                    {item.label}
                  </p>
                  <p className="mt-3 font-display text-3xl text-ink">{item.value}</p>
                  <p className="mt-2 text-sm leading-6 text-muted">{item.detail}</p>
                </div>
              ))}
            </div>
          </div>

          <AppCard
            eyebrow="What the platform coordinates"
            title="A public site and academic workspace in one product shell"
            description="The starter demonstrates how marketing pages, AI learning messaging, and internal tutoring workflows can live together cleanly."
          >
            <div className="grid gap-4">
              <div className="rounded-[24px] border border-line bg-soft/70 p-5">
                <div className="flex items-center gap-3">
                  <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-panel text-brand-700 shadow-sm">
                    <GraduationCap className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="font-semibold text-ink">Student learning plans</p>
                    <p className="text-sm text-muted">Weekly goals, recap notes, and readiness cues.</p>
                  </div>
                </div>
              </div>
              <div className="rounded-[24px] border border-line bg-soft/70 p-5">
                <div className="flex items-center gap-3">
                  <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-panel text-brand-700 shadow-sm">
                    <Home className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="font-semibold text-ink">Home tuition operations</p>
                    <p className="text-sm text-muted">Scheduling, family updates, and tutor matching in one flow.</p>
                  </div>
                </div>
              </div>
              <div className="rounded-[24px] border border-line bg-soft/70 p-5">
                <div className="flex items-center gap-3">
                  <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-panel text-accent-500 shadow-sm">
                    <Bot className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="font-semibold text-ink">AI-guided workflows</p>
                    <p className="text-sm text-muted">Mock recap drafting, prompts, and adaptive planning signals.</p>
                  </div>
                </div>
              </div>
            </div>
          </AppCard>
        </div>
      </section>

      <section className="mx-auto max-w-[1280px] px-4 py-6 sm:px-6">
        <AppCard
          eyebrow="Course search"
          title="Find the right course path"
          description="Search mock course offerings by subject, teacher, or learning tag without leaving the home page."
        >
          <div className="grid gap-4 lg:grid-cols-[1fr_auto]">
            <Input
              label="Search courses"
              leadingIcon={Search}
              placeholder="Try math, coding, chemistry, or exam prep"
              value={courseQuery}
              onChange={(event) => setCourseQuery(event.target.value)}
            />
            <div className="flex items-end">
              <Button
                as={Link}
                to="/courses"
                variant="secondary"
                className="w-full lg:w-auto"
              >
                View all courses
              </Button>
            </div>
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {filteredCourses.map((course, index) => (
              <article
                key={course.id}
                className="rounded-[24px] border border-line bg-panel p-5 shadow-sm"
              >
                <img
                  src={course.imageUrl || courseImages[index % courseImages.length]}
                  alt={course.title}
                  className="mb-4 h-32 w-full rounded-2xl object-cover"
                />
                <div className="flex items-center justify-between gap-3">
                  <span className="rounded-full bg-soft px-3 py-1 text-xs font-semibold text-brand-700">
                    {course.subject}
                  </span>
                  <span className="text-sm font-semibold text-muted-strong">
                    {course.price}
                  </span>
                </div>
                <h3 className="mt-4 font-display text-xl text-ink">{course.title}</h3>
                <p className="mt-3 text-sm leading-6 text-muted">{course.summary}</p>
                <div className="mt-4 flex flex-wrap gap-2 text-xs text-muted-strong">
                  <span className="rounded-full bg-soft px-3 py-1">{course.level}</span>
                  <span className="rounded-full bg-soft px-3 py-1">{course.format}</span>
                  <span className="rounded-full bg-soft px-3 py-1">{course.duration}</span>
                </div>
              </article>
            ))}
          </div>
        </AppCard>
      </section>

      <section className="mx-auto max-w-[1280px] px-4 py-6 sm:px-6">
        <AppCard
          eyebrow="Teacher search"
          title="Discover tutors by specialty"
          description="Use mock teacher profiles to explore subject expertise, availability, and teaching focus."
        >
          <div className="grid gap-4 lg:grid-cols-[1fr_auto]">
            <Input
              label="Search teachers"
              leadingIcon={UsersRound}
              placeholder="Try science, writing, coding, or mentor"
              value={teacherQuery}
              onChange={(event) => setTeacherQuery(event.target.value)}
            />
            <div className="flex items-end">
              <Button
                as={Link}
                to="/teachers"
                variant="secondary"
                className="w-full lg:w-auto"
              >
                Meet all teachers
              </Button>
            </div>
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {filteredTeachers.map((teacher) => (
              <article
                key={teacher.id}
                className="rounded-[24px] border border-line bg-panel p-5 shadow-sm"
              >
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted">
                  {teacher.specialty}
                </p>
                <h3 className="mt-3 font-display text-xl text-ink">{teacher.name}</h3>
                <p className="mt-2 text-sm text-muted">
                  {teacher.experience} experience - {teacher.rating}
                </p>
                <p className="mt-3 text-sm leading-6 text-muted">{teacher.summary}</p>
                <div className="mt-4 flex flex-wrap gap-2 text-xs text-muted-strong">
                  {teacher.subjects.map((subject) => (
                    <span key={subject} className="rounded-full bg-soft px-3 py-1">
                      {subject}
                    </span>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </AppCard>
      </section>

      <section className="mx-auto max-w-[1280px] px-4 py-6 sm:px-6">
        <AppCard
          eyebrow="AI learning features"
          title="Mock AI support that strengthens the tutoring relationship"
          description="These feature cards are marketing content only, designed to show how AI capabilities could be presented inside EduAssist."
        >
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {aiLearningFeatures.map((feature, index) => {
              const Icon = featureIcons[index % featureIcons.length]

              return (
                <article
                  key={feature.title}
                  className="rounded-[24px] border border-line bg-soft/70 p-5"
                >
                  <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-panel text-brand-700 shadow-sm">
                    <Icon className="h-5 w-5" />
                  </span>
                  <h3 className="mt-4 font-display text-xl text-ink">{feature.title}</h3>
                  <p className="mt-3 text-sm leading-6 text-muted">
                    {feature.description}
                  </p>
                </article>
              )
            })}
          </div>
        </AppCard>
      </section>

      <section className="mx-auto max-w-[1280px] px-4 py-6 sm:px-6">
        <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
          <AppCard
            eyebrow="Home tuition"
            title="Designed for in-home academic support"
            description="EduAssist focuses on the practical details that make home tuition dependable for busy families."
          >
            <div className="grid gap-4">
              {homeTuitionHighlights.map((item) => (
                <div
                  key={item.title}
                  className="rounded-[24px] border border-line bg-panel p-5 shadow-sm"
                >
                  <h3 className="font-display text-xl text-ink">{item.title}</h3>
                  <p className="mt-3 text-sm leading-6 text-muted">{item.description}</p>
                </div>
              ))}
            </div>
          </AppCard>

          <AppCard
            eyebrow="How it helps"
            title="A calmer weekly rhythm"
            description="From tutor arrival to parent recap, the product keeps every step visible."
          >
            <div className="space-y-4">
              {[
                'Tutor is matched to subject, schedule, and learner needs.',
                'Session planning and notes stay attached to the student profile.',
                'Families receive a simple weekly summary instead of scattered updates.',
                'Admins monitor quality, progress, and tutor capacity from one dashboard.',
              ].map((item) => (
                <div key={item} className="flex items-start gap-3">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 text-brand-700" />
                  <p className="text-sm leading-6 text-muted-strong">{item}</p>
                </div>
              ))}
            </div>
          </AppCard>
        </div>
      </section>

      <section className="mx-auto max-w-[1280px] px-4 py-6 sm:px-6">
        <div className="grid gap-6 xl:grid-cols-2">
          <AppCard
            eyebrow="Student benefits"
            title="What learners gain"
            description="The public site highlights how EduAssist supports consistent academic momentum."
          >
            <div className="grid gap-4">
              {studentBenefits.map((benefit) => (
                <div key={benefit} className="flex items-start gap-3 rounded-[22px] border border-line bg-panel p-4 shadow-sm">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 text-brand-700" />
                  <p className="text-sm leading-6 text-muted-strong">{benefit}</p>
                </div>
              ))}
            </div>
          </AppCard>

          <AppCard
            eyebrow="Teacher benefits"
            title="What tutors and teams gain"
            description="Professional tutoring feels stronger when planning and communication tools are built in."
          >
            <div className="grid gap-4">
              {teacherBenefits.map((benefit) => (
                <div key={benefit} className="flex items-start gap-3 rounded-[22px] border border-line bg-panel p-4 shadow-sm">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 text-accent-500" />
                  <p className="text-sm leading-6 text-muted-strong">{benefit}</p>
                </div>
              ))}
            </div>
          </AppCard>
        </div>
      </section>

      <section className="mx-auto max-w-[1280px] px-4 py-6 sm:px-6">
        <AppCard
          eyebrow="Testimonials"
          title="What the mock audience says"
          description="These sample testimonials are included as local content to shape the public marketing experience."
        >
          <div className="grid gap-4 md:grid-cols-3">
            {testimonials.map((item) => (
              <article
                key={item.name}
                className="rounded-[24px] border border-line bg-panel p-5 shadow-sm"
              >
                <p className="text-sm leading-7 text-muted-strong">"{item.quote}"</p>
                <p className="mt-4 font-semibold text-ink">{item.name}</p>
                <p className="mt-1 text-sm text-muted">{item.role}</p>
              </article>
            ))}
          </div>
        </AppCard>
      </section>

      <section className="mx-auto max-w-[1280px] px-4 py-6 sm:px-6">
        <AppCard
          eyebrow="FAQ"
          title="Frequently asked questions"
          description="Clear answers help families and tutors understand the product value before onboarding."
        >
          <div className="grid gap-4">
            {faqItems.map((item) => (
              <details
                key={item.question}
                className="rounded-[24px] border border-line bg-panel p-5 shadow-sm"
              >
                <summary className="cursor-pointer list-none font-semibold text-ink">
                  {item.question}
                </summary>
                <p className="mt-3 text-sm leading-7 text-muted">{item.answer}</p>
              </details>
            ))}
          </div>
        </AppCard>
      </section>
    </div>
  )
}

export default HomePage
