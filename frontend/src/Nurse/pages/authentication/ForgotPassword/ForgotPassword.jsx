import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { LuArrowLeft, LuInfo, LuLockKeyhole, LuMail, LuSend, LuShieldCheck } from 'react-icons/lu'
import AuthLayout from '../../../components/layout/AuthLayout/AuthLayout.jsx'
import Input from '../../../components/common/Input/Input.jsx'
import Button from '../../../components/common/Button/Button.jsx'
import './ForgotPassword.css'

const EMAIL_REGEX =
  /^[A-Za-z][A-Za-z0-9]*(\.[A-Za-z0-9]+)*@[A-Za-z0-9]+(\.[A-Za-z0-9]+)*\.(com|in|net)$/i

function ForgotPassword() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()

    if (!EMAIL_REGEX.test(email.trim())) {
      setError('Enter a valid registered email address')
      toast.error('Enter a valid email address', { id: 'forgot-password-toast' })
      return
    }

    setError('')
    toast.success('If an account exists, password reset instructions will be sent.', {
      id: 'forgot-password-toast',
    })
  }

  return (
    <AuthLayout>
      <section className="forgot-password">
        <div className="forgot-password__welcome">
          <h1 className="forgot-password__title">
            Forgot Your
            <br />
            <span className="forgot-password__title-accent">Password?</span>
          </h1>
          <p className="forgot-password__desc">
            No worries! Enter your registered email address and we'll send you a link to reset
            your password.
          </p>
        </div>

        <div className="forgot-password__card">
          <div className="forgot-password__avatar">
            <LuLockKeyhole aria-hidden="true" />
          </div>
          <h2 className="forgot-password__card-title">Forgot Password</h2>
          <p className="forgot-password__card-subtitle">Reset your nurse portal password</p>

          <form className="forgot-password__form" onSubmit={handleSubmit} noValidate>
            <Input
              id="reset-email"
              name="email"
              label="Nurse ID / Registered Email"
              labelIcon={LuMail}
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value)
                if (error) setError('')
              }}
              placeholder="nurse.name@luxhealthcare.com"
              autoComplete="email"
              error={error}
            />
            <Button type="submit" icon={LuSend}>
              Send Reset Link
            </Button>
          </form>

          <div className="forgot-password__notice">
            <LuInfo aria-hidden="true" />
            <p>
              You will receive a password reset link in your registered email within a few
              minutes. The link will be valid for <strong>30 minutes.</strong>
            </p>
          </div>

          <div className="forgot-password__divider" />
          <Button
            variant="outline"
            icon={LuArrowLeft}
            onClick={() => navigate('/signin')}
          >
            Back to Login
          </Button>
          <p className="forgot-password__secure">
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

export default ForgotPassword
