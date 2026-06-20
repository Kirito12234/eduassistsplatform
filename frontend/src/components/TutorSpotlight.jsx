import { Clock3, Star, UsersRound } from 'lucide-react'

const apiOrigin = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api').replace('/api', '')

function assetUrl(path) {
  if (!path) return ''
  return path.startsWith('http') ? path : `${apiOrigin}${path}`
}

function TutorSpotlight({ tutors }) {
  return (
    <div className="grid gap-4">
      {tutors.map((tutor) => (
        <article
          key={tutor.name}
          className="rounded-[24px] border border-line bg-panel p-5 shadow-sm"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-soft text-lg font-bold text-brand-700">
                {tutor.avatarUrl ? (
                  <img src={assetUrl(tutor.avatarUrl)} alt={tutor.name} className="h-full w-full object-cover" />
                ) : (
                  tutor.name?.slice(0, 1) || 'T'
                )}
              </div>
              <div>
                <h3 className="font-display text-xl text-ink">{tutor.name}</h3>
                <p className="mt-1 text-sm text-muted">{tutor.specialty}</p>
              </div>
            </div>

            <span className="rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700">
              {tutor.rating}
            </span>
          </div>

          <p className="mt-4 text-sm leading-6 text-muted">{tutor.focus}</p>

          <div className="mt-4 flex flex-wrap gap-3 text-sm text-muted-strong">
            <span className="inline-flex items-center gap-2 rounded-full bg-soft px-3 py-2">
              <UsersRound className="h-4 w-4 text-brand-700" />
              {tutor.students} students
            </span>
            <span className="inline-flex items-center gap-2 rounded-full bg-soft px-3 py-2">
              <Clock3 className="h-4 w-4 text-brand-700" />
              {tutor.availability}
            </span>
            <span className="inline-flex items-center gap-2 rounded-full bg-soft px-3 py-2">
              <Star className="h-4 w-4 text-accent-500" />
              Parent trust strong
            </span>
          </div>
        </article>
      ))}
    </div>
  )
}

export default TutorSpotlight
