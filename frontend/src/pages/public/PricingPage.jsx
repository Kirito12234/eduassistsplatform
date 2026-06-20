import { CheckCircle2, Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'

import AppCard from '../../components/ui/AppCard.jsx'
import Button from '../../components/ui/Button.jsx'
import { pricingPlans } from '../../data/publicSite.js'

function PricingPage() {
  return (
    <div className="mx-auto max-w-[1280px] px-4 py-10 sm:px-6 sm:py-16">
      <div className="space-y-6">
        <span className="academic-chip">Pricing</span>
        <h1 className="max-w-4xl font-display text-4xl text-ink sm:text-5xl">
          Premium AI study plans in simple monthly dollars.
        </h1>
        <p className="max-w-3xl text-base leading-8 text-muted sm:text-lg">
          Choose Free, Plus, or Pro for progressively more AI study help, revision generation, and learning workflow support.
        </p>
      </div>

      <section className="mt-10">
        <div className="grid gap-6 xl:grid-cols-3">
          {pricingPlans.map((plan, index) => (
            <AppCard
              key={plan.name}
              className={index === 1 ? 'border-brand-200' : ''}
              eyebrow={plan.badge}
              title={plan.name}
              description={plan.description}
              actions={
                index === 1 ? (
                  <span className="rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700">
                    Recommended
                  </span>
                ) : null
              }
            >
              <div className="flex items-end gap-1">
                <p className="font-display text-5xl text-ink">{plan.price}</p>
                <p className="pb-2 text-sm font-semibold text-muted">{plan.cadence}</p>
              </div>

              <div className="mt-6 space-y-3">
                {plan.features.map((feature) => (
                  <div key={feature} className="flex items-start gap-3">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 text-brand-700" />
                    <p className="text-sm leading-6 text-muted-strong">{feature}</p>
                  </div>
                ))}
              </div>

              <div className="mt-6">
                <Button
                  as={Link}
                  to={`/register?plan=${encodeURIComponent(plan.name.toLowerCase())}`}
                  className="w-full"
                >
                  {plan.price === '$0' ? 'Start free' : `Upgrade to ${plan.name}`}
                </Button>
              </div>
            </AppCard>
          ))}
        </div>
      </section>

      <section className="mt-6">
        <AppCard
          eyebrow="Planning support"
          title="Need a more tailored setup?"
          description="For mock enterprise onboarding, EduAssist can position custom tutor capacity planning, operations consulting, and branded guardian communications."
        >
          <div className="flex items-start gap-3 rounded-[24px] border border-line bg-soft/70 p-5">
            <Sparkles className="mt-1 h-5 w-5 text-accent-500" />
            <p className="text-sm leading-7 text-muted">
              Student upgrades are available from the Payments page after login, with Bank transfer, eSewa, and PayPal payment records.
            </p>
          </div>
        </AppCard>
      </section>
    </div>
  )
}

export default PricingPage
