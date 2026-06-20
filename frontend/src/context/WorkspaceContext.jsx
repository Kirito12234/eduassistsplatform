import { createContext, useEffect, useState } from 'react'

const WorkspaceContext = createContext(null)

const STORAGE_KEYS = {
  role: 'eduassist-active-role',
  theme: 'eduassist-theme',
}

function resolveInitialTheme() {
  const storedTheme = window.localStorage.getItem(STORAGE_KEYS.theme)

  if (storedTheme === 'light' || storedTheme === 'dark') {
    return storedTheme
  }

  return window.matchMedia('(prefers-color-scheme: dark)').matches
    ? 'dark'
    : 'light'
}

function resolveInitialRole() {
  try {
    const storedUser = JSON.parse(window.localStorage.getItem('eduassist_user') || 'null')
    if (storedUser?.role === 'student' || storedUser?.role === 'teacher' || storedUser?.role === 'admin') {
      return storedUser.role
    }
  } catch {
    // Fall back to the last workspace role when stored user data is unavailable.
  }

  const storedRole = window.localStorage.getItem(STORAGE_KEYS.role)

  if (storedRole === 'student' || storedRole === 'teacher' || storedRole === 'admin') {
    return storedRole
  }

  return 'admin'
}

function WorkspaceProvider({ children }) {
  const [theme, setTheme] = useState(resolveInitialTheme)
  const [activeRole, setActiveRole] = useState(resolveInitialRole)

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    window.localStorage.setItem(STORAGE_KEYS.theme, theme)
  }, [theme])

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEYS.role, activeRole)
  }, [activeRole])

  useEffect(() => {
    const syncAuthenticatedRole = (event) => {
      const eventRole = event?.detail?.role
      if (eventRole === 'student' || eventRole === 'teacher' || eventRole === 'admin') {
        setActiveRole(eventRole)
        return
      }

      setActiveRole(resolveInitialRole())
    }

    window.addEventListener('eduassist:session-updated', syncAuthenticatedRole)
    window.addEventListener('eduassist:user-updated', syncAuthenticatedRole)
    return () => {
      window.removeEventListener('eduassist:session-updated', syncAuthenticatedRole)
      window.removeEventListener('eduassist:user-updated', syncAuthenticatedRole)
    }
  }, [])

  const toggleTheme = () => {
    setTheme((currentTheme) => (currentTheme === 'light' ? 'dark' : 'light'))
  }

  return (
    <WorkspaceContext.Provider
      value={{ activeRole, theme, toggleTheme }}
    >
      {children}
    </WorkspaceContext.Provider>
  )
}

export { WorkspaceContext, WorkspaceProvider }
