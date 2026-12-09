import { useState } from 'react'
import { ArrowRight } from 'lucide-react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import AuthLayout from '../components/AuthLayout'
import PasswordField from '../components/PasswordField'
import { useAuth } from '../hooks/useAuth'

export default function Register() {
  const { register, user, loading } = useAuth()
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  if (loading) return <main className="auth-loading" aria-live="polite">Checking your account…</main>
  if (user) return <Navigate to="/profile" replace />

  const submit = async (event) => {
    event.preventDefault()
    setError('')
    if (password !== confirmPassword) {
      setError('Your passwords do not match.')
      return
    }
    setBusy(true)
    try {
      await register({ name, email, phone, password })
      navigate('/profile', { replace: true })
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <AuthLayout
      eyebrow="MAKE YOURSELF AT HOME"
      title="Let’s make days easier."
      description="Create an account for a quicker, more personal Dashora."
      footer={<>Already have an account? <Link to="/signin">Sign in <ArrowRight size={14} /></Link></>}
    >
      <form className="auth-form register-form" onSubmit={submit}>
        <label className="auth-field" htmlFor="register-name">
          <span>Your name</span>
          <input id="register-name" name="name" autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} placeholder="e.g. Aanya Sharma" minLength={2} maxLength={80} required />
        </label>
        <label className="auth-field" htmlFor="register-email">
          <span>Email address</span>
          <input id="register-email" name="email" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" maxLength={254} required />
        </label>
        <label className="auth-field" htmlFor="register-phone">
          <span>Mobile number <small>(optional)</small></span>
          <span className="phone-input auth-phone-input"><span>🇮🇳 +91</span><input id="register-phone" name="phone" type="tel" inputMode="numeric" autoComplete="tel-national" value={phone} onChange={(event) => setPhone(event.target.value)} placeholder="10-digit number" maxLength={16} /></span>
        </label>
        <PasswordField id="register-password" name="password" label="Create a password" autoComplete="new-password" value={password} onChange={(event) => setPassword(event.target.value)} hint="Use at least 8 characters." />
        <PasswordField id="register-confirm-password" name="confirmPassword" label="Confirm password" autoComplete="new-password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} />
        {error && <p className="auth-error" role="alert">{error}</p>}
        <button className="button button-lime auth-submit" type="submit" disabled={busy}>
          {busy ? 'Creating your account…' : 'Create account'} {!busy && <ArrowRight size={17} />}
        </button>
        <p className="auth-terms">By creating an account, you agree to use this local demonstration responsibly. No marketing messages are sent.</p>
      </form>
    </AuthLayout>
  )
}
