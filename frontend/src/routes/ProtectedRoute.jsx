import { Navigate, Outlet, useLocation } from 'react-router-dom'

import { getStoredSession } from '../services/authService.js'

const roleHome = {
  student: '/student-dashboard',
  teacher: '/dashboard',
  admin: '/dashboard',
}

function ProtectedRoute({ allowedRoles }) {
  const location = useLocation()
  const { token, user } = getStoredSession()

  if (!token || !user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />
  }

  if (!allowedRoles.includes(user.role)) {
    return <Navigate to={roleHome[user.role] || '/login'} replace />
  }

  return <Outlet />
}

export default ProtectedRoute
