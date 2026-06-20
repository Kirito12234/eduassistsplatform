import { Search, Star, UsersRound } from 'lucide-react'
import { useDeferredValue, useState } from 'react'

import AppCard from '../../components/ui/AppCard.jsx'
import Input from '../../components/ui/Input.jsx'
import { teacherProfiles } from '../../data/publicSite.js'

function TeachersPage() {
  const [query, setQuery] = useState('')
  const deferredQuery = useDeferredValue(query)

  const filteredTeachers = teacherProfiles.filter((teacher) => {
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

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-10 sm:px-6 sm:py-16">
      <div className="space-y-6">
        <span className="academic-chip">Teachers</span>
        <h1 className="max-w-4xl font-display text-4xl text-ink sm:text-5xl">
          Meet the mock tutor bench behind the EduAssist academic experience.
        </h1>
        <p className="max-w-3xl text-base leading-8 text-muted sm:text-lg">
          Teacher profiles on this page are static sample content and demonstrate how subject fit, availability, and teaching style can be surfaced publicly.
        </p>
      </div>

      <section className="mt-10">
        <AppCard
          eyebrow="Tutor search"
          title="Search by subject or teaching focus"
          description="Quickly filter the sample teacher roster using the same frontend-only approach as the home page."
        >
          <Input
            label="Teacher search"
            leadingIcon={Search}
            placeholder="Search mentor, science, coding, or English"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />

          <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {filteredTeachers.map((teacher) => (
              <article
                key={teacher.id}
                className="rounded-[24px] border border-line bg-panel p-5 shadow-sm"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted">
                      {teacher.specialty}
                    </p>
                    <h3 className="mt-3 font-display text-2xl text-ink">{teacher.name}</h3>
                  </div>
                  <span className="rounded-full bg-soft px-3 py-1 text-xs font-semibold text-brand-700">
                    {teacher.rating}
                  </span>
                </div>

                <p className="mt-3 text-sm leading-6 text-muted">{teacher.summary}</p>

                <div className="mt-4 grid gap-3 text-sm text-muted-strong">
                  <div className="flex items-center gap-2">
                    <UsersRound className="h-4 w-4 text-brand-700" />
                    {teacher.students} students supported
                  </div>
                  <div className="flex items-center gap-2">
                    <Star className="h-4 w-4 text-accent-500" />
                    {teacher.experience} experience
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap gap-2 text-xs text-muted-strong">
                  {teacher.subjects.map((subject) => (
                    <span key={subject} className="rounded-full bg-soft px-3 py-1">
                      {subject}
                    </span>
                  ))}
                </div>

                <p className="mt-4 text-sm text-muted">Availability: {teacher.availability}</p>
              </article>
            ))}
          </div>
        </AppCard>
      </section>
    </div>
  )
}

export default TeachersPage
