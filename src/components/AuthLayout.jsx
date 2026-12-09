import { ArrowLeft, Leaf, Zap } from 'lucide-react'
import { Link } from 'react-router-dom'
import Brand from './Brand'

export default function AuthLayout({ eyebrow, title, description, children, footer }) {
  return (
    <main className="auth-page">
      <aside className="auth-brand-panel">
        <Brand light />
        <div className="auth-brand-message">
          <span className="auth-brand-sparkle">✳</span>
          <span className="auth-brand-kicker">GOOD THINGS, RIGHT AROUND THE CORNER</span>
          <h2>Your everyday,<br />a little easier.</h2>
          <p>One account for the little things that make every day feel good.</p>
        </div>
        <div className="auth-illustration" aria-hidden="true">
          <span className="auth-orbit auth-orbit-one" />
          <span className="auth-orbit auth-orbit-two" />
          <span className="auth-orbit auth-orbit-three" />
          <span className="auth-illustration-basket">🧺</span>
          <span className="auth-float auth-float-one"><Leaf size={18} /></span>
          <span className="auth-float auth-float-two"><Zap size={17} fill="currentColor" /></span>
          <span className="auth-float auth-float-three">🍊</span>
        </div>
        <span className="auth-brand-foot">FRESHNESS MEETS SPEED.</span>
      </aside>
      <section className="auth-form-panel">
        <Link className="auth-back-link" to="/"><ArrowLeft size={15} /> Back to the storefront</Link>
        <div className="auth-form-content">
          <span className="section-kicker">{eyebrow}</span>
          <h1>{title}</h1>
          <p className="auth-description">{description}</p>
          {children}
          <div className="auth-form-footer">{footer}</div>
          <p className="auth-privacy-note">Your account is stored securely on this device’s DASHORA demo server.</p>
        </div>
      </section>
    </main>
  )
}
