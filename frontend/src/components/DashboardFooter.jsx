import { Link } from 'react-router-dom'

import { navigationItems } from '../data/navigation.js'

function DashboardFooter() {
  return (
    <footer className="mt-6 rounded-[28px] border border-line bg-panel px-5 py-5 shadow-sm">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p className="font-display text-lg text-ink">EduAssist Workspace</p>
          <p className="mt-1 text-sm text-muted">
            Internal academic operations, role-based tutoring views, and mock reporting surfaces.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-sm text-muted-strong">
          {navigationItems.map((item) => (
            <Link key={item.path} to={item.path}>
              {item.label}
            </Link>
          ))}
        </div>
      </div>
    </footer>
  )
}

export default DashboardFooter
