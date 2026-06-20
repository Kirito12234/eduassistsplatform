import { Outlet } from 'react-router-dom'

import Footer from '../components/Footer.jsx'
import PublicNavbar from '../components/public/PublicNavbar.jsx'

function PublicLayout() {
  return (
    <div className="min-h-screen bg-page text-ink">
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute left-[-8%] top-[-10%] h-96 w-96 rounded-full bg-brand-300/18 blur-3xl" />
        <div className="absolute right-[-10%] top-[6%] h-[28rem] w-[28rem] rounded-full bg-accent-400/16 blur-3xl" />
        <div className="absolute bottom-[-12%] left-[25%] h-80 w-80 rounded-full bg-sky-300/14 blur-3xl" />
      </div>

      <div className="relative">
        <PublicNavbar />
        <main>
          <Outlet />
        </main>
        <Footer />
      </div>
    </div>
  )
}

export default PublicLayout
