import apiClient, { setAuthToken } from './apiClient.js'

const TOKEN_KEY = 'eduassist_token'
const USER_KEY = 'eduassist_user'

function saveSession({ token, user }) {
  if (token) {
    window.localStorage.setItem(TOKEN_KEY, token)
    setAuthToken(token)
  }

  if (user) {
    window.localStorage.setItem(USER_KEY, JSON.stringify(user))
    window.localStorage.setItem('eduassist-active-role', user.role)
    window.dispatchEvent(new CustomEvent('eduassist:session-updated', { detail: user }))
  }
}

export function saveUser(user) {
  if (user) {
    window.localStorage.setItem(USER_KEY, JSON.stringify(user))
    window.dispatchEvent(new CustomEvent('eduassist:user-updated', { detail: user }))
  }
}

export async function login(credentials) {
  const response = await apiClient.post('/auth/login', {
    ...credentials,
    email: credentials.email.trim().toLowerCase(),
  })
  const session = response.data.data
  saveSession(session)
  return session
}

export async function register(payload) {
  const response = await apiClient.post('/auth/register', {
    ...payload,
    email: payload.email.trim().toLowerCase(),
  })
  return response.data.data
}

export async function logout() {
  try {
    await apiClient.post('/auth/logout')
  } finally {
    clearSession()
  }
}

export function getStoredSession() {
  const token = window.localStorage.getItem(TOKEN_KEY)
  const userValue = window.localStorage.getItem(USER_KEY)
  const user = userValue ? JSON.parse(userValue) : null

  if (token) {
    setAuthToken(token)
  }

  return { token, user }
}

export function clearSession() {
  window.localStorage.removeItem(TOKEN_KEY)
  window.localStorage.removeItem(USER_KEY)
  window.localStorage.removeItem('eduassist-active-role')
  setAuthToken(null)
  window.dispatchEvent(new CustomEvent('eduassist:session-updated'))
}
