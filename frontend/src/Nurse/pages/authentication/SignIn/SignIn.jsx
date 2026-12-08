import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { FaUserNurse } from 'react-icons/fa'
import {
  LuMail,
  LuLock,
  LuLogIn,
  LuUserPlus,
  LuShieldCheck,
  LuCheck,
  LuX,
} from 'react-icons/lu'
import AuthLayout from '../../../components/layout/AuthLayout/AuthLayout.jsx'
import Input from '../../../components/common/Input/Input.jsx'
import Button from '../../../components/common/Button/Button.jsx'
import './SignIn.css'

// Starts with a letter (so phone numbers are rejected); letters, numbers and dots allowed;
// must contain @ and end in .com, .in or .net
const EMAIL_REGEX =
  /^[A-Za-z][A-Za-z0-9]*(\.[A-Za-z0-9]+)*@[A-Za-z0-9]+(\.[A-Za-z0-9]+)*\.(com|in|net)$/i

const PASSWORD_RULES = [
  { id: 'length', label: 'At least 8 characters', test: (v) => v.length >= 8 },
  {
    id: 'letters',
    label: 'Include uppercase and lowercase letters',
    test: (v) => /[A-Z]/.test(v) && /[a-z]/.test(v),
  },
  { id: 'number', label: 'One number (0-9)', test: (v) => /\d/.test(v) },
  {
    id: 'special',
    label: 'One special character (!@#$%…)',
    test: (v) => /[^A-Za-z0-9\s]/.test(v),
  },
]

function SignIn() {
  const navigate = useNavigate()
  const [form, setForm] = useState({ identifier: '', password: '', remember: false })
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    setForm((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value }))
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }))
  }

  const allRulesMet = PASSWORD_RULES.every((rule) => rule.test(form.password))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitted(true)

    if (!EMAIL_REGEX.test(form.identifier.trim())) {
      setErrors({ identifier: 'Enter a valid email address' })
      toast.error('Invalid email', { id: 'login-toast' })
      return
    }
    setErrors({})

    if (!form.password) {
      toast.error('Password is required', { id: 'login-toast' })
      return
    }
    if (!allRulesMet) {
      toast.error('Password does not meet the requirements', { id: 'login-toast' })
      return
    }

    try {
      setLoading(true)
      await new Promise((resolve) => setTimeout(resolve, 800))
      toast.success('Signed in successfully', { id: 'login-toast' })
    } catch (err) {
      if (err?.response?.status === 401) {
        toast.error('Incorrect password', { id: 'login-toast' })
      } else {
        toast.error('Something went wrong. Please try again.', { id: 'login-toast' })
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout>
      <section className="signin">
        {/* Left: welcome text */}
        <div className="signin__welcome">
          <h1 className="signin__title">
            Welcome to
            <br />
            LUX Healthcare
            <br />
            <span className="signin__title-accent">Nurse Portal</span>
          </h1>
          <p className="signin__desc">
            Access patient care, vitals, nursing tasks, medication review and care
            coordination in one secure place.
          </p>
        </div>

        {/* Right: login card */}
        <div className="signin__card">
          <div className="signin__avatar">
            <FaUserNurse aria-hidden="true" />
          </div>
          <h2 className="signin__card-title">Nurse Login</h2>
          <p className="signin__card-subtitle">Sign in to your LUX Healthcare Nurse Portal</p>

          <form className="signin__form" onSubmit={handleSubmit} noValidate>
            <Input
              id="identifier"
              name="identifier"
              label="Email"
              labelIcon={LuMail}
              type="email"
              value={form.identifier}
              onChange={handleChange}
              placeholder="nurse.name@luxhealthcare.com"
              autoComplete="email"
              error={errors.identifier}
            />

            <Input
              id="password"
              name="password"
              label="Password"
              labelIcon={LuLock}
              type="password"
              value={form.password}
              onChange={handleChange}
              placeholder="Enter your password"
              autoComplete="current-password"
              error={errors.password}
            />

            {(form.password || submitted) && !allRulesMet && (
              <ul className="pw-rules" aria-live="polite">
                {PASSWORD_RULES.map((rule) => {
                  const ok = rule.test(form.password)
                  return (
                    <li
                      key={rule.id}
                      className={`pw-rules__item${ok ? ' pw-rules__item--ok' : ''}`}
                    >
                      {ok ? <LuCheck aria-hidden="true" /> : <LuX aria-hidden="true" />}
                      <span>{rule.label}</span>
                    </li>
                  )
                })}
              </ul>
            )}

            <div className="signin__options">
              <label className="signin__remember">
                <input
                  type="checkbox"
                  name="remember"
                  checked={form.remember}
                  onChange={handleChange}
                />
                <span className="signin__checkbox" aria-hidden="true" />
                <span>Remember me</span>
              </label>

              <Link to="/forgot-password" className="signin__forgot">
                Forgot Password?
              </Link>
            </div>

            <Button type="submit" icon={LuLogIn} loading={loading}>
              Login
            </Button>
          </form>

          <div className="signin__divider">
            <span>New Nurse?</span>
          </div>

          <Button
            variant="outline"
            icon={LuUserPlus}
            onClick={() => navigate('/signup')}
          >
            Request Access
          </Button>

          <p className="signin__secure">
            <LuShieldCheck aria-hidden="true" />
            <span>Secure</span>
            <span aria-hidden="true">•</span>
            <span>HIPAA-Compliant Access</span>
          </p>
        </div>
      </section>
    </AuthLayout>
  )
}

export default SignIn
