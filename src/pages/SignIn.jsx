import { useState } from 'react'
import { ArrowRight } from 'lucide-react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import AuthLayout from '../components/AuthLayout'
import PasswordField from '../components/PasswordField'
import { useAuth } from '../hooks/useAuth'

export default function SignIn() {
  const { login, user, loading } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  if (loading) return <main className="auth-loading" aria-live="polite">Checking your account…</main>
  if (user) return <Navigate to="/profile" replace />

  const submit = async (event) => {
    event.preventDefault()
    setError('')
    setBusy(true)
    try {
      await login({ email, password })
      navigate(location.state?.from?.pathname || '/profile', { replace: true })
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <AuthLayout
      eyebrow="WELCOME BACK"
      title="Good to see you again."
      description="Sign in to pick up where you left off."
      footer={<>New around here? <Link to="/register">Create an account <ArrowRight size={14} /></Link></>}
    >
      <form className="auth-form" onSubmit={submit}>
        <label className="auth-field" htmlFor="signin-email">
          <span>Email address</span>
          <input id="signin-email" name="email" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" maxLength={254} required />
        </label>
        <PasswordField id="signin-password" name="password" label="Password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} />
        {error && <p className="auth-error" role="alert">{error}</p>}
        <button className="button button-lime auth-submit" type="submit" disabled={busy}>
          {busy ? 'Signing you in…' : 'Sign in'} {!busy && <ArrowRight size={17} />}
        </button>
      </form>
    </AuthLayout>
  )
}
