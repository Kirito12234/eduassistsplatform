import { ArrowRight, CalendarPlus, Download, X } from 'lucide-react'
import { useState } from 'react'
import { Link, Outlet, useLocation } from 'react-router-dom'

import AdminSidebar from '../components/AdminSidebar.jsx'
import DashboardFooter from '../components/DashboardFooter.jsx'
import Navbar from '../components/Navbar.jsx'
import StudentSidebar from '../components/StudentSidebar.jsx'
import TeacherSidebar from '../components/TeacherSidebar.jsx'
import Button from '../components/ui/Button.jsx'
import { navigationItems } from '../data/navigation.js'
import { roleSidebarContent } from '../data/sidebarNavigation.js'
import { useAppContext } from '../hooks/useAppContext.js'
import { useWorkspace } from '../hooks/useWorkspace.js'

const sidebarMap = {
  admin: AdminSidebar,
  student: StudentSidebar,
  teacher: TeacherSidebar,
}

function DashboardLayout() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)
  const location = useLocation()
  const { activeRole } = useWorkspace()
  const { dashboard } = useAppContext()

  const currentPage =
    navigationItems.find(({ path }) => path === location.pathname) ??
    navigationItems[0]

  const currentRole = roleSidebarContent[activeRole]
  const Sidebar = sidebarMap[activeRole]

  const heroMetrics = dashboard?.overview?.slice(0, 2) ?? []
  const exportOverview = () => {
    const blob = new Blob([JSON.stringify(dashboard ?? {}, null, 2)], {
      type: 'application/json',
    })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'eduassist-dashboard-overview.json'
    link.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="min-h-screen bg-page text-ink">
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute left-[-12%] top-[-12%] h-80 w-80 rounded-full bg-brand-300/25 blur-3xl" />
        <div className="absolute right-[-8%] top-[12%] h-96 w-96 rounded-full bg-accent-400/20 blur-3xl" />
        <div className="absolute bottom-[-10%] left-[20%] h-80 w-80 rounded-full bg-sky-300/18 blur-3xl" />
      </div>

      <div className="relative mx-auto flex min-h-screen w-full max-w-[1600px] gap-4 px-4 py-4 sm:px-6">
        {isSidebarOpen ? (
          <button
            type="button"
            aria-label="Close navigation"
            onClick={() => setIsSidebarOpen(false)}
            className="fixed inset-0 z-40 bg-slate-950/40 backdrop-blur-sm lg:hidden"
          />
        ) : null}

        <div
          className={`fixed inset-y-4 left-4 z-50 w-[308px] transition-transform duration-300 lg:static lg:translate-x-0 ${
            isSidebarOpen ? 'translate-x-0' : '-translate-x-[120%]'
          }`}
        >
          <div className="relative h-full">
            <button
              type="button"
              aria-label="Close sidebar"
              onClick={() => setIsSidebarOpen(false)}
              className="absolute right-4 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-2xl border border-white/15 bg-white/10 text-white backdrop-blur-sm lg:hidden"
            >
              <X className="h-5 w-5" />
            </button>

            <Sidebar onNavigate={() => setIsSidebarOpen(false)} />
          </div>
        </div>

        <div className="flex min-h-screen flex-1 flex-col lg:pl-2">
          <Navbar onMenuToggle={() => setIsSidebarOpen(true)} />

          <section className="surface-panel relative overflow-hidden p-6 sm:p-8">
            <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-r from-brand-500/15 via-accent-500/10 to-sky-400/15" />

            <div className="relative grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
              <div>
                <span className="academic-chip">
                  {currentPage.eyebrow} / {currentRole.label}
                </span>
                <h1 className="mt-5 max-w-3xl font-display text-3xl text-ink sm:text-[2.8rem]">
                  {currentPage.title}
                </h1>
                <p className="mt-4 max-w-2xl text-sm leading-7 text-muted">
                  {currentPage.description}
                </p>

                <div className="mt-6 flex flex-wrap gap-3">
                  <Button as={Link} to="/dashboard/schedule" icon={CalendarPlus}>
                    Booking requests
                  </Button>
                  <Button variant="secondary" icon={Download} onClick={exportOverview}>
                    Export overview
                  </Button>
                  <Button as={Link} to="/dashboard/students" variant="ghost" icon={ArrowRight}>
                    Review academic flow
                  </Button>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                {heroMetrics.length ? (
                  heroMetrics.map((metric) => (
                    <div
                      key={metric.id}
                      className="rounded-[26px] border border-line bg-panel p-5 shadow-sm"
                    >
                      <p className="text-xs font-semibold uppercase tracking-[0.22em] text-muted">
                        {metric.label}
                      </p>
                      <p className="mt-4 font-display text-4xl text-ink">
                        {metric.value}
                      </p>
                      <p className="mt-2 text-sm leading-6 text-muted">
                        {metric.change}
                      </p>
                    </div>
                  ))
                ) : (
                  <div className="rounded-[26px] border border-line bg-panel p-5 shadow-sm sm:col-span-2">
                    <p className="text-sm text-muted">
                      Dashboard metrics will appear here when the local snapshot loads.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </section>

          <main className="mt-6 flex-1">
            <Outlet />
          </main>

          <DashboardFooter />
        </div>
      </div>
    </div>
  )
}

export default DashboardLayout
