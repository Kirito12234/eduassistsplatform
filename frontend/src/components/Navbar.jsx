import { LogOut, Menu, MoonStar, Search, SunMedium } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'

import brandMark from '../assets/brand-mark.svg'
import { useWorkspace } from '../hooks/useWorkspace.js'
import { getStoredSession, logout } from '../services/authService.js'
import Button from './ui/Button.jsx'
import Input from './ui/Input.jsx'

const apiOrigin = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api').replace('/api', '')

function assetUrl(path) {
  if (!path) return ''
  return path.startsWith('http') ? path : `${apiOrigin}${path}`
}

function Navbar({ onMenuToggle }) {
  const { activeRole, theme, toggleTheme } = useWorkspace()
  const { user: storedUser } = getStoredSession()
  const [user, setUser] = useState(storedUser)
  const navigate = useNavigate()
  const [search, setSearch] = useState('')
  const avatar = assetUrl(user?.avatarUrl)

  useEffect(() => {
    const syncUser = (event) => {
      setUser(event.detail || getStoredSession().user)
    }

    window.addEventListener('eduassist:user-updated', syncUser)
    window.addEventListener('eduassist:session-updated', syncUser)

    return () => {
      window.removeEventListener('eduassist:user-updated', syncUser)
      window.removeEventListener('eduassist:session-updated', syncUser)
    }
  }, [])

  const submitSearch = (event) => {
    event.preventDefault()
    const query = search.trim()
    if (!query) return
    const text = query.toLowerCase()
    const path = /(session|booking|calendar|schedule)/.test(text)
      ? '/dashboard/schedule'
      : /(course|quiz|lesson|assignment)/.test(text)
        ? '/dashboard/courses'
        : /(ai|plan|intervention|generate)/.test(text)
          ? '/dashboard/ai-studio'
          : '/dashboard/students'
    navigate(`${path}?q=${encodeURIComponent(query)}`)
  }

  return (
    <header className="surface-panel sticky top-4 z-30 mb-6 p-4 sm:p-5">
      <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
        <div className="flex items-center gap-3">
          <Button
            variant="secondary"
            size="icon"
            className="lg:hidden"
            onClick={onMenuToggle}
            aria-label="Open navigation"
          >
            <Menu className="h-5 w-5" />
          </Button>

          <Link to="/dashboard" className="flex items-center gap-3 lg:hidden">
            <img src={brandMark} alt="EduAssist HomeTutor" className="h-11 w-11" />
            <div>
              <p className="font-display text-lg text-ink">EduAssist</p>
              <p className="text-xs uppercase tracking-[0.24em] text-muted">
                HomeTutor
              </p>
            </div>
          </Link>
        </div>

        <form onSubmit={submitSearch} className="flex-1 xl:max-w-xl">
          <Input
            aria-label="Search the platform"
            leadingIcon={Search}
            placeholder="Search students, tutors, sessions, or reports"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </form>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-3 rounded-2xl bg-soft/90 px-4 py-2">
            <div className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-xl bg-brand-50 text-sm font-bold uppercase text-brand-700">
              {avatar ? (
                <img src={avatar} alt={user?.name || 'Profile'} className="h-full w-full object-cover" />
              ) : (
                user?.name?.slice(0, 1) || activeRole.slice(0, 1)
              )}
            </div>
            <div>
              <p className="text-sm font-semibold text-ink">{user?.name || 'EduAssist user'}</p>
              <p className="text-xs capitalize text-muted">{activeRole} workspace</p>
            </div>
          </div>

          <Button
            variant="secondary"
            size="icon"
            onClick={toggleTheme}
            aria-label="Toggle color theme"
          >
            {theme === 'light' ? (
              <MoonStar className="h-5 w-5" />
            ) : (
              <SunMedium className="h-5 w-5" />
            )}
          </Button>
          <Button
            variant="secondary"
            size="icon"
            aria-label="Log out"
            onClick={async () => {
              await logout()
              navigate('/login', { replace: true, state: { message: 'You logged out successfully.' } })
            }}
          >
            <LogOut className="h-5 w-5" />
          </Button>
        </div>
      </div>
    </header>
  )
}

export default Navbar
