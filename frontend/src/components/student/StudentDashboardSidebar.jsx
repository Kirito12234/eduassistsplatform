import { Flame, LogOut } from 'lucide-react'
import { useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'

import brandMark from '../../assets/brand-mark.svg'
import {
  studentDashboardNavigation,
  studentProfile,
} from '../../data/studentDashboard.js'
import Button from '../ui/Button.jsx'
import { logout } from '../../services/authService.js'

const apiOrigin = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api').replace('/api', '')

function assetUrl(path) {
  if (!path) return ''
  return path.startsWith('http') ? path : `${apiOrigin}${path}`
}

function StudentDashboardSidebar({ currentProfile, currentUser, onNavigate }) {
  const navigate = useNavigate()
  const [isPhotoOpen, setIsPhotoOpen] = useState(false)
  const avatarUrl = assetUrl(currentUser?.avatarUrl || currentProfile?.photoUrl)
  const displayName = currentUser?.name || studentProfile.name
  const target = currentProfile?.learningGoals || studentProfile.target

  return (
    <aside className="flex h-full flex-col rounded-[34px] border border-line bg-panel p-4 shadow-[var(--shadow-elevated)]">
      <div className="rounded-[28px] bg-gradient-to-br from-brand-600 via-brand-500 to-accent-500 p-5 text-white">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => avatarUrl && setIsPhotoOpen(true)}
            className="rounded-2xl focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white/40"
            aria-label="Open profile photo"
          >
            {avatarUrl ? (
              <img src={avatarUrl} alt={displayName} className="h-11 w-11 rounded-2xl object-cover ring-2 ring-white/60" />
            ) : (
              <img src={brandMark} alt="EduAssist HomeTutor" className="h-11 w-11" />
            )}
          </button>
          <div>
            <p className="font-display text-lg">{displayName}</p>
            <p className="text-xs uppercase tracking-[0.24em] text-white/75">
              Student Hub
            </p>
          </div>
        </div>

        <div className="mt-6">
          <span className="inline-flex rounded-full bg-white/14 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.24em] text-white/85">
            Learning mode
          </span>
          <h2 className="mt-4 font-display text-2xl">
            Study with structure, not guesswork.
          </h2>
          <p className="mt-3 text-sm leading-6 text-white/84">
            Your dashboard keeps courses, bookings, quizzes, and AI study help in one place.
          </p>
        </div>
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
        <div className="rounded-[24px] border border-line bg-soft/70 p-4">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-panel text-brand-700 shadow-sm">
              <Flame className="h-5 w-5" />
            </span>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted">
                Streak
              </p>
              <p className="font-display text-2xl text-ink">{studentProfile.streak}</p>
            </div>
          </div>
        </div>

        <div className="rounded-[24px] border border-line bg-soft/70 p-4">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted">
            Current target
          </p>
          <p className="mt-2 text-sm leading-6 text-muted-strong">
            {target}
          </p>
        </div>
      </div>

      <nav className="mt-6 flex-1 space-y-2 overflow-y-auto pr-1">
        {studentDashboardNavigation.map((item) => {
          const Icon = item.icon

          return (
            <NavLink
              key={item.key}
              to={item.path}
              end={item.path === '/student-dashboard'}
              onClick={onNavigate}
              className={({ isActive }) =>
                `block rounded-[24px] border px-4 py-4 transition ${
                  isActive
                    ? 'border-brand-200 bg-soft/80 shadow-sm'
                    : 'border-transparent hover:border-line hover:bg-soft/70'
                }`
              }
            >
              <div className="flex items-start gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-panel text-brand-700 shadow-sm">
                  <Icon className="h-5 w-5" />
                </span>
                <div>
                  <p className="font-semibold text-ink">{item.label}</p>
                  <p className="mt-1 text-sm leading-5 text-muted">
                    {item.description}
                  </p>
                </div>
              </div>
            </NavLink>
          )
        })}
      </nav>

      <div className="mt-auto pt-6">
        <Button
          variant="ghost"
          className="w-full"
          icon={LogOut}
          onClick={async () => {
            await logout()
            onNavigate?.()
            navigate('/login', { replace: true, state: { message: 'You logged out successfully.' } })
          }}
        >
          Log out
        </Button>
      </div>

      {isPhotoOpen ? (
        <button
          type="button"
          aria-label="Close profile photo"
          onClick={() => setIsPhotoOpen(false)}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/75 p-6 backdrop-blur-sm"
        >
          <img
            src={avatarUrl}
            alt={displayName}
            className="max-h-[82vh] max-w-[92vw] rounded-[28px] border border-white/20 object-contain shadow-2xl"
          />
        </button>
      ) : null}
    </aside>
  )
}

export default StudentDashboardSidebar
