import { Zap } from 'lucide-react'

export default function Brand({ light = false }) {
  return (
    <a className={`brand${light ? ' brand-light' : ''}`} href="/" aria-label="Dashora home">
      <span className="brand-mark"><Zap size={19} fill="currentColor" strokeWidth={2.5} /></span>
      <span>DASHORA<span className="brand-period">.</span></span>
    </a>
  )
}
