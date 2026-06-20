import { Menu, MoonStar, SunMedium, X } from 'lucide-react'
import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'

import brandMark from '../../assets/brand-mark.svg'
import { publicNavigation } from '../../data/publicSite.js'
import { useWorkspace } from '../../hooks/useWorkspace.js'
import Button from '../ui/Button.jsx'

function PublicNavbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const { theme, toggleTheme } = useWorkspace()

  return (
    <header className="sticky top-0 z-40 border-b border-line/70 bg-page/85 backdrop-blur-xl">
      <div className="mx-auto flex max-w-[1280px] items-center justify-between gap-4 px-4 py-4 sm:px-6">
        <Link to="/" className="flex items-center gap-3">
          <img src={brandMark} alt="EduAssist HomeTutor" className="h-11 w-11" />
          <div>
            <p className="font-display text-lg text-ink">EduAssist</p>
            <p className="text-xs uppercase tracking-[0.24em] text-muted">
              HomeTutor
            </p>
          </div>
        </Link>

        <nav className="hidden items-center gap-6 lg:flex">
          {publicNavigation.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === '/'}
              className={({ isActive }) =>
                `text-sm font-medium transition ${
                  isActive ? 'text-brand-700' : 'text-muted-strong hover:text-ink'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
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
          <Button as={Link} to="/login" variant="secondary">
            Login
          </Button>
          <Button as={Link} to="/register">
            Register
          </Button>
        </div>

        <div className="flex items-center gap-2 lg:hidden">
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
            onClick={() => setIsMenuOpen((open) => !open)}
            aria-label="Toggle site navigation"
          >
            {isMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </div>
      </div>

      {isMenuOpen ? (
        <div className="border-t border-line/70 bg-panel lg:hidden">
          <div className="mx-auto flex max-w-[1280px] flex-col gap-2 px-4 py-4 sm:px-6">
            {publicNavigation.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === '/'}
                onClick={() => setIsMenuOpen(false)}
                className={({ isActive }) =>
                  `rounded-2xl px-4 py-3 text-sm font-medium transition ${
                    isActive
                      ? 'bg-soft text-brand-700'
                      : 'text-muted-strong hover:bg-soft hover:text-ink'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
            <Button
              as={Link}
              to="/login"
              variant="secondary"
              className="mt-2 w-full"
              onClick={() => setIsMenuOpen(false)}
            >
              Login
            </Button>
            <Button
              as={Link}
              to="/register"
              className="mt-2 w-full"
              onClick={() => setIsMenuOpen(false)}
            >
              Register
            </Button>
          </div>
        </div>
      ) : null}
    </header>
  )
}

export default PublicNavbar
