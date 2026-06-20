import { BookOpen, Compass, Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'

import AppCard from '../../components/ui/AppCard.jsx'
import Button from '../../components/ui/Button.jsx'
import {
  aboutMilestones,
  aboutValues,
  heroStats,
} from '../../data/publicSite.js'

function AboutPage() {
  const icons = [Compass, BookOpen, Sparkles]

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-10 sm:px-6 sm:py-16">
      <div className="space-y-6">
        <span className="academic-chip">About EduAssist</span>
        <h1 className="max-w-4xl font-display text-4xl text-ink sm:text-5xl">
          Built to make tutoring operations feel academically rigorous and operationally calm.
        </h1>
        <p className="max-w-3xl text-base leading-8 text-muted sm:text-lg">
          EduAssist HomeTutor is a mock EdTech SaaS concept focused on learners, tutors, and families who need better visibility into home tuition, scheduling, and progress tracking.
        </p>
      </div>

      <section className="mt-10 grid gap-4 md:grid-cols-3">
        {heroStats.map((item) => (
          <div key={item.label} className="rounded-[24px] border border-line bg-panel p-5 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted">
              {item.label}
            </p>
            <p className="mt-3 font-display text-3xl text-ink">{item.value}</p>
            <p className="mt-2 text-sm leading-6 text-muted">{item.detail}</p>
          </div>
        ))}
      </section>

      <section className="mt-6 grid gap-6 xl:grid-cols-[1fr_1fr]">
        <AppCard
          eyebrow="Mission"
          title="Why the product exists"
          description="The goal is straightforward: reduce academic coordination friction so more teaching energy goes into learner outcomes."
        >
          <p className="text-sm leading-7 text-muted">
            Families often manage tutors, schedule changes, lesson notes, and progress updates across disconnected tools. EduAssist proposes one cohesive workflow where public discovery, tutor operations, and student progress surfaces share the same product language.
          </p>
          <div className="mt-5">
            <Button as={Link} to="/contact">
              Talk to the team
            </Button>
          </div>
        </AppCard>

        <AppCard
          eyebrow="Approach"
          title="What defines the product direction"
          description="The platform concept blends modern SaaS patterns with an academic tone that feels trustworthy rather than generic."
        >
          <div className="grid gap-4">
            {aboutValues.map((value, index) => {
              const Icon = icons[index % icons.length]

              return (
                <div key={value.title} className="rounded-[22px] border border-line bg-soft/70 p-4">
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-panel text-brand-700 shadow-sm">
                      <Icon className="h-5 w-5" />
                    </span>
                    <h3 className="font-display text-xl text-ink">{value.title}</h3>
                  </div>
                  <p className="mt-3 text-sm leading-6 text-muted">{value.description}</p>
                </div>
              )
            })}
          </div>
        </AppCard>
      </section>

      <section className="mt-6">
        <AppCard
          eyebrow="Milestones"
          title="A mock roadmap of progress"
          description="These milestones are local content, included to shape the public brand story and product trajectory."
        >
          <div className="grid gap-4 md:grid-cols-3">
            {aboutMilestones.map((item) => (
              <article
                key={item.year}
                className="rounded-[24px] border border-line bg-panel p-5 shadow-sm"
              >
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-700">
                  {item.year}
                </p>
                <h3 className="mt-3 font-display text-xl text-ink">{item.title}</h3>
                <p className="mt-3 text-sm leading-6 text-muted">{item.description}</p>
              </article>
            ))}
          </div>
        </AppCard>
      </section>
    </div>
  )
}

export default AboutPage
