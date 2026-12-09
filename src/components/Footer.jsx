import { AtSign, Camera, MessageCircle } from 'lucide-react'
import Brand from './Brand'

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-main">
        <div className="footer-about"><Brand light /><p>Good things, right around the corner.<br />Freshness meets speed, every single day.</p><div className="social-links"><a href="https://instagram.com" aria-label="Instagram"><Camera size={17} /></a><a href="https://x.com" aria-label="X"><AtSign size={17} /></a><a href="https://linkedin.com" aria-label="LinkedIn"><MessageCircle size={17} /></a></div></div>
        <div><h3>Explore</h3><a href="/#categories">Categories</a><a href="/#products">Popular near you</a><a href="/checkout">Checkout</a></div>
        <div><h3>Need a hand?</h3><a href="mailto:hello@dashora.demo">hello@dashora.demo</a><span>+91 80 5555 0101</span><span>Bengaluru, India</span></div>
        <div className="footer-promise"><span>✳</span><h3>10 minutes.<br />That's our promise.</h3><p>Neighborhood favourites, delivered with a little extra care.</p></div>
      </div>
      <div className="footer-bottom"><span>© 2026 DASHORA. Made for the everyday.</span><span>Demo storefront · No actual orders fulfilled</span></div>
    </footer>
  )
}
