import { Link } from 'react-router-dom'

import { contactChannels, publicNavigation } from '../data/publicSite.js'

function Footer() {
  return (
    <footer className="mt-16 border-t border-line/80 bg-panel/80">
      <div className="mx-auto grid max-w-[1280px] gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[1.2fr_0.8fr_0.8fr]">
        <div>
          <span className="academic-chip">EduAssist HomeTutor</span>
          <h2 className="mt-5 font-display text-2xl text-ink sm:text-3xl">
            A modern academic platform for home tuition, family visibility, and tutor operations.
          </h2>
          <p className="mt-4 max-w-xl text-sm leading-7 text-muted">
            This public site uses local mock data only and showcases how EduAssist could present courses, tutors, AI learning workflows, and pricing in a production-ready frontend.
          </p>
        </div>

        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-muted">
            Explore
          </p>
          <div className="mt-4 grid gap-3 text-sm text-muted-strong">
            {publicNavigation.map((item) => (
              <Link key={item.path} to={item.path}>
                {item.label}
              </Link>
            ))}
            <Link to="/dashboard">Dashboard</Link>
          </div>
        </div>

        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-muted">
            Contact
          </p>
          <div className="mt-4 space-y-4">
            {contactChannels.map((item) => (
              <div key={item.label}>
                <p className="text-sm font-semibold text-ink">{item.label}</p>
                <p className="mt-1 text-sm text-muted-strong">{item.value}</p>
                <p className="mt-1 text-sm leading-6 text-muted">{item.note}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </footer>
  )
}

export default Footer
