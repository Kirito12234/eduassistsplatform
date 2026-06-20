import { createContext, startTransition, useEffect, useState } from 'react'

import { getDashboardSnapshot } from '../services/dashboardService.js'

const AppContext = createContext(null)

async function resolveDashboardSnapshot(onSuccess, onError) {
  try {
    const nextDashboard = await getDashboardSnapshot()
    onSuccess(nextDashboard)
  } catch {
    onError(
      'Unable to load the backend dashboard. Verify the backend server is running on localhost:5000.',
    )
  }
}

function AppProvider({ children }) {
  const [dashboard, setDashboard] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const refreshDashboard = async () => {
    setLoading(true)
    setError('')

    await resolveDashboardSnapshot(
      (nextDashboard) => {
        startTransition(() => {
          setDashboard(nextDashboard)
        })
      },
      setError,
    )

    setLoading(false)
  }

  useEffect(() => {
    let active = true

    void resolveDashboardSnapshot(
      (nextDashboard) => {
        if (!active) {
          return
        }

        startTransition(() => {
          setDashboard(nextDashboard)
        })
        setLoading(false)
      },
      (message) => {
        if (!active) {
          return
        }

        setError(message)
        setLoading(false)
      },
    )

    return () => {
      active = false
    }
  }, [])

  return (
    <AppContext.Provider
      value={{ dashboard, error, loading, refreshDashboard }}
    >
      {children}
    </AppContext.Provider>
  )
}

export { AppContext, AppProvider }
