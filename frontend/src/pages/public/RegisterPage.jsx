import { KeyRound, Mail, UserRound } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'

import Button from '../../components/ui/Button.jsx'
import Input from '../../components/ui/Input.jsx'
import { register } from '../../services/authService.js'

const roles = [
  {
    id: 'student',
    label: 'Student',
    description: 'For learners tracking goals, sessions, and progress.',
  },
  {
    id: 'teacher',
    label: 'Teacher',
    description: 'For tutors planning sessions and supporting students.',
  },
]

function RegisterPage() {
  const navigate = useNavigate()
  const [role, setRole] = useState('student')
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  })
  const [status, setStatus] = useState({ type: 'idle', message: '' })
  const [isSubmitting, setIsSubmitting] = useState(false)

  function handleChange(event) {
    setFormData((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }))
  }

  async function handleSubmit(event) {
    event.preventDefault()

    if (formData.password !== formData.confirmPassword) {
      setStatus({ type: 'error', message: 'Passwords do not match.' })
      return
    }

    try {
      setIsSubmitting(true)
      setStatus({ type: 'idle', message: '' })
      const session = await register({
        name: formData.name,
        email: formData.email,
        password: formData.password,
        role,
      })

      setStatus({
        type: 'success',
        message: `Account created for ${session.user.name}. Redirecting to login...`,
      })
      setTimeout(() => {
        navigate('/login', {
          state: {
            message: 'Account created successfully. Please login with your new credentials.',
            email: formData.email,
          },
        })
      }, 900)
    } catch (error) {
      const backendMessage = error.response?.data?.message
      const networkMessage = error.code === 'ERR_NETWORK'
        ? 'Cannot reach backend API. Start backend on port 5000 and make sure CORS allows this frontend port.'
        : ''

      setStatus({
        type: 'error',
        message: backendMessage || networkMessage || 'Unable to register. Check backend server and try again.',
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="animate-rise-in">
      <span className="academic-chip">Register</span>
      <h2 className="mt-5 font-display text-3xl font-bold text-ink sm:text-4xl">
        Create your EduAssist account
      </h2>
      <p className="mt-4 max-w-xl text-sm leading-7 text-muted">
        Create a student or teacher account using the backend API at localhost:5000.
      </p>

      <form onSubmit={handleSubmit} className="mt-8 space-y-5">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">
            Role
          </p>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {roles.map((item) => (
              <label
                key={item.id}
                className={`cursor-pointer rounded-xl border p-4 transition ${
                  role === item.id
                    ? 'border-brand-300 bg-brand-50 shadow-sm'
                    : 'border-line bg-panel hover:bg-soft'
                }`}
              >
                <input
                  type="radio"
                  name="role"
                  value={item.id}
                  checked={role === item.id}
                  onChange={() => setRole(item.id)}
                  className="sr-only"
                />
                <p className="font-semibold text-ink">{item.label}</p>
                <p className="mt-2 text-sm leading-6 text-muted">{item.description}</p>
              </label>
            ))}
          </div>
        </div>

        <Input
          label="Name"
          type="text"
          name="name"
          value={formData.name}
          onChange={handleChange}
          autoComplete="name"
          placeholder="Full name"
          leadingIcon={UserRound}
          required
        />
        <Input
          label="Email"
          type="email"
          name="email"
          value={formData.email}
          onChange={handleChange}
          autoComplete="email"
          placeholder="you@example.com"
          leadingIcon={Mail}
          required
        />
        <Input
          label="Password"
          type="password"
          name="password"
          value={formData.password}
          onChange={handleChange}
          autoComplete="new-password"
          placeholder="Create a password"
          leadingIcon={KeyRound}
          minLength={6}
          required
        />
        <Input
          label="Confirm password"
          type="password"
          name="confirmPassword"
          value={formData.confirmPassword}
          onChange={handleChange}
          autoComplete="new-password"
          placeholder="Confirm your password"
          leadingIcon={KeyRound}
          minLength={6}
          required
        />

        <div className="rounded-xl border border-line bg-soft/70 px-4 py-4">
          <p className="text-sm leading-6 text-muted">
            Selected role: <span className="font-semibold text-ink">{role}</span>. This role is sent to the backend during registration.
          </p>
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
          {isSubmitting ? 'Creating account...' : 'Create account'}
        </Button>
      </form>

      <p className="mt-6 text-sm text-muted">
        Already have an account?{' '}
        <Link to="/login" className="font-semibold text-brand-700">
          Login here
        </Link>
      </p>
    </div>
  )
}

export default RegisterPage
