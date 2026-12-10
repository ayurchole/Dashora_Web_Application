import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { MapPin, Search, ShoppingBag, UserRound, X } from 'lucide-react'
import { useCart } from '../hooks/useCart'
import { useAuth } from '../hooks/useAuth'
import Brand from './Brand'

export default function Header({ onOpenCart }) {
  const { itemCount } = useCart()
  const { user, loading } = useAuth()
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const query = searchParams.get('q') || ''
  const [locationOpen, setLocationOpen] = useState(false)
  const [deliveryLocation, setDeliveryLocation] = useState('Indiranagar, Bengaluru')

  const search = (event) => {
    event.preventDefault()
    navigate(`/?q=${encodeURIComponent(query.trim())}`)
    document.getElementById('products')?.scrollIntoView({ behavior: 'smooth' })
  }
  const updateQuery = (value) => setSearchParams(value ? { q: value } : {}, { replace: true })

  return (
    <header className="site-header">
      <div className="header-inner">
        <Brand />
        <div className="location-wrap">
          <button className="location-button" onClick={() => setLocationOpen(!locationOpen)} aria-expanded={locationOpen}>
            <MapPin size={17} />
            <span><small>Delivering to</small><strong>{deliveryLocation}</strong></span>
            <span className="chevron">⌄</span>
          </button>
          {locationOpen && (
            <div className="location-menu">
              <p>Choose your delivery area</p>
              {['Indiranagar, Bengaluru', 'Koramangala, Bengaluru', 'HSR Layout, Bengaluru'].map((place) => (
                <button key={place} onClick={() => { setDeliveryLocation(place); setLocationOpen(false) }}>
                  <MapPin size={15} />{place}{place === deliveryLocation ? <span>✓</span> : null}
                </button>
              ))}
            </div>
          )}
        </div>
        <form className="search-form" role="search" onSubmit={search}>
          <Search size={19} />
          <input value={query} onChange={(event) => updateQuery(event.target.value)} placeholder="Search for groceries, fruits..." aria-label="Search products" />
          {query && <button className="clear-search" type="button" onClick={() => navigate('/')} aria-label="Clear search"><X size={15} /></button>}
        </form>
        <div className="header-actions">
          <div className="delivery-chip"><span className="pulse-dot" />10 min</div>
          <button className="icon-button profile-button" aria-label={user ? 'Open your profile' : 'Sign in or create an account'} onClick={() => navigate(user ? '/profile' : '/signin')} disabled={loading}>
            <UserRound size={19} /><span className="account-label">{loading ? 'Account' : user ? user.name.split(' ')[0] : 'Sign in'}</span>
          </button>
          {user?.isAdmin && <button className="admin-nav-button" onClick={() => navigate('/admin')}>Admin</button>}
          <button className="cart-button" onClick={onOpenCart} aria-label={`Open cart, ${itemCount} items`}>
            <ShoppingBag size={19} /><span>Cart</span>
            {itemCount > 0 && <span className="cart-count">{itemCount}</span>}
          </button>
        </div>
      </div>
      <div className="mobile-header-bottom">
        <form className="search-form" role="search" onSubmit={search}>
          <Search size={19} />
          <input value={query} onChange={(event) => updateQuery(event.target.value)} placeholder="Search products..." aria-label="Search products" />
          {query && <button className="clear-search" type="button" onClick={() => navigate('/')} aria-label="Clear search"><X size={15} /></button>}
        </form>
      </div>
    </header>
  )
}
