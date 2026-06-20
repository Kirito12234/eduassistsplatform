import { Mail, Phone } from 'lucide-react'
import { useState } from 'react'

import AppCard from '../../components/ui/AppCard.jsx'
import Button from '../../components/ui/Button.jsx'
import Input from '../../components/ui/Input.jsx'
import { contactChannels } from '../../data/publicSite.js'

function ContactPage() {
  const [status, setStatus] = useState('')
  const icons = {
    Email: Mail,
    Phone: Phone,
  }

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-10 sm:px-6 sm:py-16">
      <div className="space-y-6">
        <span className="academic-chip">Contact</span>
        <h1 className="max-w-4xl font-display text-4xl text-ink sm:text-5xl">
          Start a conversation about tutoring, onboarding, or academic operations.
        </h1>
        <p className="max-w-3xl text-base leading-8 text-muted sm:text-lg">
          Share your learner needs, tutor requirements, or academic operations questions with EduAssist.
        </p>
      </div>

      <section className="mt-10 grid gap-6 xl:grid-cols-[1.05fr_0.95fr]">
        <AppCard
          eyebrow="Contact form"
          title="Request a demo or consultation"
          description="Send an inquiry and get a confirmation instantly."
        >
          <form
            onSubmit={(event) => {
              event.preventDefault()
              setStatus('Inquiry captured. We will get back to you soon.')
            }}
          >
            <div className="grid gap-4 md:grid-cols-2">
              <Input label="First name" name="firstName" placeholder="First name" required />
              <Input label="Last name" name="lastName" placeholder="Last name" required />
              <Input label="Email" name="email" type="email" placeholder="Email address" required />
              <Input label="Phone" name="phone" placeholder="Phone number" />
            </div>
            <div className="mt-4">
              <Input
                label="What do you need?"
                name="need"
                placeholder="Home tuition setup, tutor onboarding, or product walkthrough"
                required
              />
            </div>
            <label className="mt-4 block">
              <span className="text-xs font-semibold uppercase tracking-[0.2em] text-muted">
                Message
              </span>
              <textarea
                rows="6"
                name="message"
                className="mt-2 w-full rounded-[24px] border border-line bg-panel px-4 py-3 text-sm text-ink outline-none transition focus:border-brand-500 focus:ring-4 focus:ring-brand-100/70"
                placeholder="Tell us about your learner needs, tutoring team, or academic goals."
                required
              />
            </label>
            <div className="mt-5">
              <Button type="submit">Send inquiry</Button>
            </div>
            {status ? (
              <div className="mt-4 rounded-xl border border-line bg-soft/70 px-4 py-3 text-sm font-medium text-muted-strong">
                {status}
              </div>
            ) : null}
          </form>
        </AppCard>

        <AppCard
          eyebrow="Reach us"
          title="Contact channels"
          description="Use these details to reach the EduAssist team."
        >
          <div className="space-y-4">
            {contactChannels.map((channel) => {
              const Icon = icons[channel.label]

              return (
                <div
                  key={channel.label}
                  className="rounded-[24px] border border-line bg-panel p-5 shadow-sm"
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-soft text-brand-700">
                      <Icon className="h-5 w-5" />
                    </span>
                    <div>
                      <p className="font-semibold text-ink">{channel.label}</p>
                      <p className="text-sm text-muted-strong">{channel.value}</p>
                    </div>
                  </div>
                  {channel.note ? (
                    <p className="mt-3 text-sm leading-6 text-muted">{channel.note}</p>
                  ) : null}
                </div>
              )
            })}
          </div>
        </AppCard>
      </section>
    </div>
  )
}

export default ContactPage
