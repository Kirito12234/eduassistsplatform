import { Bot, CalendarRange, LayoutPanelTop, ShieldCheck, Sparkles, UsersRound } from 'lucide-react'

import AppCard from '../../components/ui/AppCard.jsx'
import {
  aiLearningFeatures,
  homeTuitionHighlights,
  platformFeatureGroups,
} from '../../data/publicSite.js'

const platformIcons = [UsersRound, CalendarRange, LayoutPanelTop]

function FeaturesPage() {
  return (
    <div className="mx-auto max-w-[1280px] px-4 py-10 sm:px-6 sm:py-16">
      <div className="space-y-6">
        <span className="academic-chip">Platform features</span>
        <h1 className="max-w-4xl font-display text-4xl text-ink sm:text-5xl">
          A feature set built for real tutoring workflows, not just generic dashboards.
        </h1>
        <p className="max-w-3xl text-base leading-8 text-muted sm:text-lg">
          EduAssist combines academic planning, home tuition coordination, and AI-guided communication patterns into one mock product surface.
        </p>
      </div>

      <section className="mt-10">
        <AppCard
          eyebrow="AI learning"
          title="Assistive intelligence with a human teaching center"
          description="Feature messaging on this page uses static content only and is intended to shape a realistic marketing narrative."
        >
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {aiLearningFeatures.map((feature) => (
              <article
                key={feature.title}
                className="rounded-[24px] border border-line bg-panel p-5 shadow-sm"
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-soft text-brand-700">
                  <Bot className="h-5 w-5" />
                </span>
                <h3 className="mt-4 font-display text-xl text-ink">{feature.title}</h3>
                <p className="mt-3 text-sm leading-6 text-muted">{feature.description}</p>
              </article>
            ))}
          </div>
        </AppCard>
      </section>

      <section className="mt-6 grid gap-6 xl:grid-cols-[1.05fr_0.95fr]">
        <AppCard
          eyebrow="Workflow design"
          title="Role-specific product value"
          description="Students, tutors, and admins each need focused surfaces instead of one overloaded workspace."
        >
          <div className="grid gap-4 md:grid-cols-3">
            {platformFeatureGroups.map((group, index) => {
              const Icon = platformIcons[index % platformIcons.length]

              return (
                <div key={group.title} className="rounded-[24px] border border-line bg-panel p-5 shadow-sm">
                  <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-soft text-brand-700">
                    <Icon className="h-5 w-5" />
                  </span>
                  <h3 className="mt-4 font-display text-xl text-ink">{group.title}</h3>
                  <div className="mt-4 space-y-3">
                    {group.points.map((point) => (
                      <div key={point} className="flex items-start gap-3">
                        <ShieldCheck className="mt-0.5 h-4 w-4 text-brand-700" />
                        <p className="text-sm leading-6 text-muted-strong">{point}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )
            })}
          </div>
        </AppCard>

        <AppCard
          eyebrow="Home tuition operations"
          title="Delivery support built into the platform story"
          description="Scheduling, tutor matching, and family updates are core product themes rather than add-ons."
        >
          <div className="space-y-4">
            {homeTuitionHighlights.map((item) => (
              <div key={item.title} className="rounded-[24px] border border-line bg-soft/70 p-5">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-panel text-accent-500 shadow-sm">
                    <Sparkles className="h-5 w-5" />
                  </span>
                  <h3 className="font-display text-xl text-ink">{item.title}</h3>
                </div>
                <p className="mt-3 text-sm leading-6 text-muted">{item.description}</p>
              </div>
            ))}
          </div>
        </AppCard>
      </section>
    </div>
  )
}

export default FeaturesPage
