import { useState } from 'react'
import { ArrowLeft, Check, Clock3, LogOut, Save, ShieldCheck, UserRound } from 'lucide-react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import PasswordField from '../components/PasswordField'
import { useAuth } from '../hooks/useAuth'

function ProfileForms({ user }) {
  const { updateProfile, changePassword, logout } = useAuth()
  const navigate = useNavigate()
  const [name, setName] = useState(user.name)
  const [phone, setPhone] = useState(user.phone || '')
  const [profileError, setProfileError] = useState('')
  const [profileMessage, setProfileMessage] = useState('')
  const [profileBusy, setProfileBusy] = useState(false)
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [passwordError, setPasswordError] = useState('')
  const [passwordMessage, setPasswordMessage] = useState('')
  const [passwordBusy, setPasswordBusy] = useState(false)
  const [logoutError, setLogoutError] = useState('')
  const [logoutBusy, setLogoutBusy] = useState(false)

  const saveProfile = async (event) => {
    event.preventDefault()
    setProfileError('')
    setProfileMessage('')
    setProfileBusy(true)
    try {
      const result = await updateProfile({ name, phone })
      setName(result.user.name)
      setPhone(result.user.phone || '')
      setProfileMessage('Your profile has been updated.')
    } catch (error) {
      setProfileError(error.message)
    } finally {
      setProfileBusy(false)
    }
  }

  const savePassword = async (event) => {
    event.preventDefault()
    setPasswordError('')
    setPasswordMessage('')
    if (newPassword !== confirmPassword) {
      setPasswordError('Your new passwords do not match.')
      return
    }
    setPasswordBusy(true)
    try {
      await changePassword({ currentPassword, newPassword })
      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
      setPasswordMessage('Password updated. Your other sessions have been signed out.')
    } catch (error) {
      setPasswordError(error.message)
    } finally {
      setPasswordBusy(false)
    }
  }

  const signOut = async () => {
    setLogoutError('')
    setLogoutBusy(true)
    try {
      await logout()
      navigate('/signin', { replace: true })
    } catch (error) {
      setLogoutError(error.message)
      setLogoutBusy(false)
    }
  }

  return (
    <main className="profile-page section-wrap">
      <Link to="/" className="back-link"><ArrowLeft size={16} /> Back to shopping</Link>
      <div className="profile-welcome">
        <div className="profile-avatar"><UserRound size={25} /></div>
        <div><span className="section-kicker">YOUR DASHORA</span><h1>Welcome back, {user.name.split(' ')[0]}.</h1><p>Your little corner of Dashora.</p></div>
        <div className="profile-member"><ShieldCheck size={17} /><span><strong>Member since</strong><small>{new Date(user.createdAt).toLocaleDateString(undefined, { month: 'short', year: 'numeric' })}</small></span></div>
      </div>
      <div className="profile-grid">
        <section className="profile-card">
          <div className="profile-card-heading"><div><span className="section-kicker">THE BASICS</span><h2>Personal details</h2></div><UserRound size={19} /></div>
          <form className="profile-form" onSubmit={saveProfile}>
            <label className="auth-field" htmlFor="profile-name"><span>Full name</span><input id="profile-name" autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} minLength={2} maxLength={80} required /></label>
            <label className="auth-field" htmlFor="profile-email"><span>Email address</span><input id="profile-email" type="email" value={user.email} readOnly /><small className="auth-field-hint">Email changes aren’t available yet.</small></label>
            <label className="auth-field" htmlFor="profile-phone"><span>Mobile number <small>(optional)</small></span><span className="phone-input auth-phone-input"><span>🇮🇳 +91</span><input id="profile-phone" type="tel" inputMode="numeric" autoComplete="tel-national" value={phone} onChange={(event) => setPhone(event.target.value)} placeholder="10-digit number" maxLength={16} /></span></label>
            {profileError && <p className="auth-error" role="alert">{profileError}</p>}
            {profileMessage && <p className="auth-success" role="status"><Check size={15} />{profileMessage}</p>}
            <button className="button button-lime auth-submit" type="submit" disabled={profileBusy}>{profileBusy ? 'Saving…' : 'Save details'} {!profileBusy && <Save size={16} />}</button>
          </form>
        </section>
        <div className="profile-side-column">
          <section className="profile-card">
            <div className="profile-card-heading"><div><span className="section-kicker">KEEP IT SECURE</span><h2>Change password</h2></div><ShieldCheck size={19} /></div>
            <form className="profile-form" onSubmit={savePassword}>
              <PasswordField id="current-password" name="currentPassword" label="Current password" autoComplete="current-password" value={currentPassword} onChange={(event) => setCurrentPassword(event.target.value)} />
              <PasswordField id="new-password" name="newPassword" label="New password" autoComplete="new-password" value={newPassword} onChange={(event) => setNewPassword(event.target.value)} hint="At least 8 characters." />
              <PasswordField id="confirm-new-password" name="confirmNewPassword" label="Confirm new password" autoComplete="new-password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} />
              {passwordError && <p className="auth-error" role="alert">{passwordError}</p>}
              {passwordMessage && <p className="auth-success" role="status"><Check size={15} />{passwordMessage}</p>}
              <button className="button button-dark auth-submit" type="submit" disabled={passwordBusy}>{passwordBusy ? 'Updating…' : 'Update password'}</button>
            </form>
          </section>
          <section className="profile-delivery-card">
            <span className="delivery-card-icon"><Clock3 size={19} /></span>
            <div><strong>Ready when you are.</strong><p>Your local favourites are just a few taps away.</p></div>
            <Link to="/#products">Start shopping <ArrowLeft size={14} /></Link>
          </section>
          <section className="profile-signout">
            <div><strong>Done for now?</strong><small>Sign out of your Dashora account on this device.</small></div>
            <button type="button" onClick={signOut} disabled={logoutBusy}><LogOut size={15} />{logoutBusy ? 'Signing out…' : 'Sign out'}</button>
            {logoutError && <p className="auth-error" role="alert">{logoutError}</p>}
          </section>
        </div>
      </div>
    </main>
  )
}

export default function Profile() {
  const { user, loading } = useAuth()
  const location = useLocation()

  if (loading) return <main className="auth-loading" aria-live="polite">Loading your profile…</main>
  if (!user) return <Navigate to="/signin" state={{ from: location }} replace />
  return <ProfileForms key={user.id} user={user} />
}
