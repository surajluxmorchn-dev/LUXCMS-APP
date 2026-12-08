import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { LuArrowLeft, LuCircleCheck, LuLockKeyhole, LuShieldCheck } from 'react-icons/lu'
import AuthLayout from '../../../components/layout/AuthLayout/AuthLayout.jsx'
import Input from '../../../components/common/Input/Input.jsx'
import Button from '../../../components/common/Button/Button.jsx'
import './ResetPassword.css'

const PASSWORD_RULES = [
  { id: 'length', label: 'At least 8 characters', test: (value) => value.length >= 8 },
  {
    id: 'letters',
    label: 'Include uppercase and lowercase letters',
    test: (value) => /[A-Z]/.test(value) && /[a-z]/.test(value),
  },
  { id: 'number', label: 'Include a number', test: (value) => /\d/.test(value) },
  {
    id: 'special',
    label: 'Include a special character (e.g., @, #, $, %, &)',
    test: (value) => /[^A-Za-z0-9\s]/.test(value),
  },
]

function ResetPassword() {
  const navigate = useNavigate()
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [confirmError, setConfirmError] = useState('')

  const rulesMet = PASSWORD_RULES.filter((rule) => rule.test(password)).length
  const allRulesMet = rulesMet === PASSWORD_RULES.length
  const strength = rulesMet === 4 ? 'Strong' : rulesMet >= 2 ? 'Medium' : 'Weak'

  const handleSubmit = (e) => {
    e.preventDefault()

    if (!allRulesMet) {
      toast.error('Password does not meet the requirements', { id: 'reset-password-toast' })
      return
    }
    if (password !== confirmPassword) {
      setConfirmError('Passwords do not match')
      toast.error('Passwords do not match', { id: 'reset-password-toast' })
      return
    }

    setConfirmError('')
    toast.success('Password updated successfully', { id: 'reset-password-toast' })
    navigate('/signin')
  }

  return (
    <AuthLayout>
      <section className="reset-password">
        <div className="reset-password__welcome">
          <h1 className="reset-password__title">
            Reset Your
            <br />
            <span className="reset-password__title-accent">Password</span>
          </h1>
          <p className="reset-password__desc">
            Create a new strong password for your nurse portal account.
          </p>
        </div>

        <div className="reset-password__card">
          <div className="reset-password__avatar">
            <LuLockKeyhole aria-hidden="true" />
          </div>
          <h2 className="reset-password__card-title">Reset Password</h2>
          <p className="reset-password__card-subtitle">Set a password to regain access to your account</p>

          <form className="reset-password__form" onSubmit={handleSubmit} noValidate>
            <Input
              id="new-password"
              name="password"
              label="New Password"
              labelIcon={LuLockKeyhole}
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Create a new password"
              autoComplete="new-password"
            />

            {password && (
              <div className={`reset-password__strength reset-password__strength--${strength.toLowerCase()}`}>
                <span>Password Strength: <strong>{strength}</strong></span>
                <div className="reset-password__strength-bars" aria-label={`Password strength: ${strength}`}>
                  {PASSWORD_RULES.map((rule, index) => (
                    <span key={rule.id} className={index < rulesMet ? 'is-filled' : ''} />
                  ))}
                </div>
              </div>
            )}

            {password && !allRulesMet && (
              <ul className="reset-password__rules" aria-live="polite">
                {PASSWORD_RULES.map((rule) => {
                  const isMet = rule.test(password)
                  return (
                    <li key={rule.id} className={isMet ? 'is-met' : ''}>
                      <span className="reset-password__rule-check" aria-hidden="true">
                        {isMet && <svg viewBox="0 0 16 16"><path d="m3.5 8 3 3 6-6" /></svg>}
                      </span>
                      <span>{rule.label}</span>
                    </li>
                  )
                })}
              </ul>
            )}

            <Input
              id="confirm-new-password"
              name="confirmPassword"
              label="Confirm New Password"
              labelIcon={LuLockKeyhole}
              type="password"
              value={confirmPassword}
              onChange={(e) => {
                setConfirmPassword(e.target.value)
                if (confirmError) setConfirmError('')
              }}
              placeholder="Re-enter your new password"
              autoComplete="new-password"
              error={confirmError}
            />

            <Button type="submit" icon={LuCircleCheck}>
              Update Password
            </Button>
          </form>

          <div className="reset-password__divider" />
          <Button
            variant="outline"
            icon={LuArrowLeft}
            onClick={() => navigate('/signin')}
          >
            Back to Login
          </Button>
          <p className="reset-password__secure">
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

export default ResetPassword
