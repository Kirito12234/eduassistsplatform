import { NavLink } from 'react-router-dom'

import brandMark from '../assets/brand-mark.svg'

function RoleSidebar({ content, onNavigate }) {
  return (
    <aside className="flex h-full flex-col rounded-[32px] border border-line bg-panel p-4 shadow-[var(--shadow-elevated)]">
      <div className="rounded-[28px] bg-gradient-to-br from-brand-600 via-brand-500 to-accent-500 p-5 text-white">
        <div className="flex items-center gap-3">
          <img src={brandMark} alt="EduAssist HomeTutor" className="h-11 w-11" />
          <div>
            <p className="font-display text-lg">EduAssist</p>
            <p className="text-xs uppercase tracking-[0.24em] text-white/75">
              {content.subtitle}
            </p>
          </div>
        </div>

        <div className="mt-6">
          <span className="inline-flex rounded-full bg-white/14 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.24em] text-white/85">
            {content.label}
          </span>
          <p className="mt-4 text-sm leading-6 text-white/78">{content.summaryCopy}</p>
        </div>
      </div>

      <div className="mt-6 rounded-[24px] border border-line bg-soft/60 p-4">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-muted">
          {content.summaryLabel}
        </p>
        <p className="mt-2 font-display text-3xl text-ink">{content.summaryValue}</p>
      </div>

      <nav className="mt-6 space-y-2">
        {content.items.map((item) => {
          const Icon = item.icon

          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === '/' || item.path === '/dashboard' || item.path === '/student-dashboard'}
              onClick={onNavigate}
              className={({ isActive }) =>
                `block rounded-[24px] border px-4 py-4 transition ${
                  isActive
                    ? 'border-brand-100 bg-soft/80 shadow-sm'
                    : 'border-transparent hover:border-line hover:bg-soft/70'
                }`
              }
            >
              <div className="flex items-start gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-brand-50 text-brand-700">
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

      <div className="mt-auto rounded-[24px] border border-line bg-soft/60 p-4">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-muted">
          Quick tools
        </p>

        <div className="mt-4 space-y-3">
          {content.quickLinks.map((item) => {
            const Icon = item.icon

            return (
              <NavLink
                key={item.label}
                to={item.path}
                onClick={onNavigate}
                className="flex items-center gap-3 rounded-2xl border border-line bg-panel px-3 py-3"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
                  <Icon className="h-4 w-4" />
                </span>
                <span className="text-sm font-medium text-muted-strong">
                  {item.label}
                </span>
              </NavLink>
            )
          })}
        </div>
      </div>
    </aside>
  )
}

export default RoleSidebar
