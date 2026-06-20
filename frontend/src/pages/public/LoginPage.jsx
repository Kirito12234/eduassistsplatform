import { KeyRound, Mail, ShieldCheck } from 'lucide-react'
import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'

import Button from '../../components/ui/Button.jsx'
import Input from '../../components/ui/Input.jsx'
import { login } from '../../services/authService.js'

function LoginPage() {
  const location = useLocation()
  const navigate = useNavigate()
  const [formData, setFormData] = useState({
    email: location.state?.email || '',
    password: '',
  })
  const [status, setStatus] = useState({
    type: location.state?.message ? 'success' : 'idle',
    message: location.state?.message || '',
  })
  const [isSubmitting, setIsSubmitting] = useState(false)

  function handleChange(event) {
    setFormData((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }))
  }

  async function handleSubmit(event) {
    event.preventDefault()

    try {
      setIsSubmitting(true)
      setStatus({ type: 'idle', message: '' })
      const session = await login(formData)
      setStatus({
        type: 'success',
        message: `Logged in as ${session.user.name}. Redirecting to dashboard...`,
      })
      setTimeout(() => {
        navigate(session.user.role === 'student' ? '/student-dashboard' : '/dashboard')
      }, 700)
    } catch (error) {
      setStatus({
        type: 'error',
        message: error.response?.data?.message || 'Unable to login. Check backend server and credentials.',
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="animate-rise-in">
      <span className="academic-chip">Login</span>
      <h2 className="mt-5 font-display text-3xl font-bold text-ink sm:text-4xl">
        Sign in to your workspace
      </h2>
      <p className="mt-4 max-w-xl text-sm leading-7 text-muted">
        Sign in with your EduAssist account. This form connects to the backend API at localhost:5000.
      </p>

      <form onSubmit={handleSubmit} className="mt-8 space-y-5">
        <Input
          label="Email"
          type="email"
          name="email"
          value={formData.email}
          onChange={handleChange}
          autoComplete="email"
          placeholder="student@example.com"
          leadingIcon={Mail}
          required
        />
        <Input
          label="Password"
          type="password"
          name="password"
          value={formData.password}
          onChange={handleChange}
          autoComplete="current-password"
          placeholder="Enter your password"
          leadingIcon={KeyRound}
          required
        />

        <div className="rounded-xl border border-line bg-soft/70 p-4">
          <div className="flex items-start gap-3">
            <ShieldCheck className="mt-0.5 h-5 w-5 text-brand-700" />
            <p className="text-sm leading-6 text-muted">
              JWT tokens are stored locally and sent with protected API requests.
            </p>
          </div>
        </div>

        {status.message ? (
          <p
            className={`rounded-2xl px-4 py-3 text-sm ${
              status.type === 'success'
                ? 'bg-emerald-50 text-emerald-700'
                : 'bg-red-50 text-red-700'
            }`}
          >
            {status.message}
          </p>
        ) : null}

        <Button type="submit" className="w-full" disabled={isSubmitting}>
          {isSubmitting ? 'Logging in...' : 'Login'}
        </Button>
      </form>

      <p className="mt-6 text-sm text-muted">
        New to EduAssist?{' '}
        <Link to="/register" className="font-semibold text-brand-700">
          Create an account
        </Link>
      </p>
    </div>
  )
}

export default LoginPage
