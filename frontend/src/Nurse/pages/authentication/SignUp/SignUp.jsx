import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { FaUserNurse } from 'react-icons/fa'
import {
  LuUser,
  LuCalendar,
  LuPhone,
  LuMail,
  LuLock,
  LuUserPlus,
  LuArrowLeft,
  LuShieldCheck,
  LuCheck,
  LuX,
} from 'react-icons/lu'
import AuthLayout from '../../../components/layout/AuthLayout/AuthLayout.jsx'
import Input from '../../../components/common/Input/Input.jsx'
import Button from '../../../components/common/Button/Button.jsx'
import './SignUp.css'

// Letters, spaces, apostrophes, dots and hyphens; 2-30 characters
const NAME_REGEX = /^[A-Za-z][A-Za-z\s'.-]{1,29}$/

// Indian mobile number: 10 digits starting with 6-9 (change if you need other countries)
const MOBILE_REGEX = /^[6-9]\d{9}$/

// Same email rule as sign in: starts with a letter, must end in .com, .in or .net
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

// Today as YYYY-MM-DD (local time), used to block future dates in the calendar
const TODAY = new Date().toLocaleDateString('en-CA')

const getAge = (dob) => {
  const birth = new Date(dob)
  const now = new Date()
  let age = now.getFullYear() - birth.getFullYear()
  const monthDiff = now.getMonth() - birth.getMonth()
  if (monthDiff < 0 || (monthDiff === 0 && now.getDate() < birth.getDate())) age--
  return age
}

const INITIAL_FORM = {
  firstName: '',
  lastName: '',
  dob: '',
  mobile: '',
  email: '',
  password: '',
  confirmPassword: '',
}

function SignUp() {
  const navigate = useNavigate()
  const [form, setForm] = useState(INITIAL_FORM)
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  const allRulesMet = PASSWORD_RULES.every((rule) => rule.test(form.password))

  // Live "passwords do not match" message while typing
  const confirmError =
    errors.confirmPassword ||
    (form.confirmPassword && form.confirmPassword !== form.password
      ? 'Passwords do not match'
      : '')

  const handleChange = (e) => {
    const { name, value } = e.target
    // Mobile accepts digits only, max 10
    const cleaned = name === 'mobile' ? value.replace(/\D/g, '').slice(0, 10) : value

    setForm((prev) => ({ ...prev, [name]: cleaned }))
    setErrors((prev) => ({
      ...prev,
      [name]: '',
      ...(name === 'password' ? { passwordRules: '' } : {}),
    }))
  }

  const validate = () => {
    const next = {}

    if (!NAME_REGEX.test(form.firstName.trim())) next.firstName = 'Enter a valid first name'
    if (!NAME_REGEX.test(form.lastName.trim())) next.lastName = 'Enter a valid last name'

    if (!form.dob) next.dob = 'Date of birth is required'
    else if (form.dob > TODAY) next.dob = 'Date of birth cannot be in the future'
    else if (getAge(form.dob) < 18) next.dob = 'You must be at least 18 years old'

    if (!MOBILE_REGEX.test(form.mobile)) next.mobile = 'Enter a valid 10-digit mobile number'

    if (!EMAIL_REGEX.test(form.email.trim())) next.email = 'Enter a valid email address'

    if (!form.password) next.password = 'Password is required'
    else if (!allRulesMet) next.passwordRules = 'Password does not meet the requirements'

    if (!form.confirmPassword) next.confirmPassword = 'Please confirm your password'
    else if (form.confirmPassword !== form.password)
      next.confirmPassword = 'Passwords do not match'

    return next
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitted(true)

    const nextErrors = validate()
    setErrors(nextErrors)

    const firstError = Object.values(nextErrors)[0]
    if (firstError) {
      toast.error(firstError, { id: 'signup-toast' })
      return
    }

    try {
      setLoading(true)
      // TODO: replace the fake delay with your real registration API call, e.g.
      // await registerApi({
      //   firstName: form.firstName.trim(),
      //   lastName: form.lastName.trim(),
      //   dob: form.dob,
      //   mobile: form.mobile,
      //   email: form.email.trim(),
      //   password: form.password,
      // })
      await new Promise((resolve) => setTimeout(resolve, 800))
      toast.success('Registration successful. Please sign in.', { id: 'signup-toast' })
      setTimeout(() => navigate('/signin'), 1200)
    } catch (err) {
      // Never show err.message here: it can expose localhost/network details
      if (err?.response?.status === 409) {
        toast.error('An account with this email already exists', { id: 'signup-toast' })
      } else {
        toast.error('Something went wrong. Please try again.', { id: 'signup-toast' })
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout>
      <section className="signup">
        {/* Left: welcome text */}
        <div className="signup__welcome">
          <h1 className="signup__title">
            Join the
            <br />
            LUX Healthcare
            <br />
            <span className="signup__title-accent">Nurse Portal</span>
          </h1>
          <p className="signup__desc">
            Create your account to access patient care, vitals, nursing tasks and care
            coordination in one secure place.
          </p>
        </div>

        {/* Right: registration card */}
        <div className="signup__card">
          <div className="signup__avatar">
            <FaUserNurse aria-hidden="true" />
          </div>
          <h2 className="signup__card-title">Nurse Registration</h2>
          <p className="signup__card-subtitle">Create your LUX Healthcare Nurse Portal account</p>

          <form className="signup__form" onSubmit={handleSubmit} noValidate>
            <div className="signup__row">
              <Input
                id="firstName"
                name="firstName"
                label="First Name"
                labelIcon={LuUser}
                value={form.firstName}
                onChange={handleChange}
                placeholder="First name"
                autoComplete="given-name"
                error={errors.firstName}
              />
              <Input
                id="lastName"
                name="lastName"
                label="Last Name"
                labelIcon={LuUser}
                value={form.lastName}
                onChange={handleChange}
                placeholder="Last name"
                autoComplete="family-name"
                error={errors.lastName}
              />
            </div>

            <div className="signup__row">
              <Input
                id="dob"
                name="dob"
                label="Date of Birth"
                labelIcon={LuCalendar}
                type="date"
                max={TODAY}
                value={form.dob}
                onChange={handleChange}
                autoComplete="bday"
                error={errors.dob}
              />
              <Input
                id="mobile"
                name="mobile"
                label="Mobile Number"
                labelIcon={LuPhone}
                type="tel"
                inputMode="numeric"
                maxLength={10}
                value={form.mobile}
                onChange={handleChange}
                placeholder="10-digit mobile number"
                autoComplete="tel"
                error={errors.mobile}
              />
            </div>

            <Input
              id="email"
              name="email"
              label="Email"
              labelIcon={LuMail}
              type="email"
              value={form.email}
              onChange={handleChange}
              placeholder="nurse.name@luxhealthcare.com"
              autoComplete="email"
              error={errors.email}
            />

            <Input
              id="password"
              name="password"
              label="Password"
              labelIcon={LuLock}
              type="password"
              value={form.password}
              onChange={handleChange}
              placeholder="Create a password"
              autoComplete="new-password"
              error={errors.password}
            />

            {(form.password || submitted) && !allRulesMet && (
              <ul className="signup__rules" aria-live="polite">
                {PASSWORD_RULES.map((rule) => {
                  const ok = rule.test(form.password)
                  return (
                    <li
                      key={rule.id}
                      className={`signup__rule${ok ? ' signup__rule--ok' : ''}`}
                    >
                      {ok ? <LuCheck aria-hidden="true" /> : <LuX aria-hidden="true" />}
                      <span>{rule.label}</span>
                    </li>
                  )
                })}
              </ul>
            )}

            <Input
              id="confirmPassword"
              name="confirmPassword"
              label="Confirm Password"
              labelIcon={LuLock}
              type="password"
              value={form.confirmPassword}
              onChange={handleChange}
              placeholder="Re-enter your password"
              autoComplete="new-password"
              error={confirmError}
            />

            <Button type="submit" icon={LuUserPlus} disabled={loading}>
              {loading ? 'Creating account…' : 'Sign Up'}
            </Button>
          </form>

          <div className="signup__divider">
            <span>Already registered?</span>
          </div>

          <Button variant="outline" icon={LuArrowLeft} onClick={() => navigate('/signin')}>
            Back to Login
          </Button>

          <p className="signup__secure">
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

export default SignUp
