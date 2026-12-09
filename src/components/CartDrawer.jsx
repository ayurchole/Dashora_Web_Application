import { AnimatePresence, motion } from 'framer-motion'
import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useCart } from '../hooks/useCart'
import { imageUrl } from '../data/products'

const deliveryFee = (subtotal) => subtotal === 0 || subtotal >= 499 ? 0 : 25

export default function CartDrawer({ open, onClose }) {
  const { items, itemCount, subtotal, changeQuantity, removeItem } = useCart()
  const navigate = useNavigate()
  const fee = deliveryFee(subtotal)

  const goToCheckout = () => {
    onClose()
    navigate('/checkout')
  }

  return (
    <AnimatePresence>
      {open && (
        <div className="drawer-layer">
          <motion.button className="drawer-backdrop" aria-label="Close cart" onClick={onClose} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
          <motion.aside className="cart-drawer" role="dialog" aria-modal="true" aria-labelledby="cart-heading" initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: 'spring', damping: 30, stiffness: 280 }}>
            <div className="drawer-header">
              <div><h2 id="cart-heading">Your basket</h2><p>{itemCount} {itemCount === 1 ? 'item' : 'items'} · ready in 10 mins</p></div>
              <button className="icon-button" onClick={onClose} aria-label="Close cart"><X size={20} /></button>
            </div>
            {items.length === 0 ? (
              <div className="empty-cart"><span><ShoppingBag size={34} /></span><h3>Your basket is taking a breather</h3><p>Add a few fresh favourites and we’ll be on our way.</p><button className="button button-dark" onClick={onClose}>Explore products</button></div>
            ) : (
              <>
                <div className="drawer-items">
                  {items.map((item) => (
                    <div className="drawer-item" key={item.id}>
                      <img src={imageUrl(item.image, 180)} alt="" />
                      <div className="drawer-item-copy"><strong>{item.name}</strong><span>{item.detail}</span><b>₹{item.price * item.quantity}</b></div>
                      <div className="drawer-item-actions">
                        <div className="quantity-control"><button onClick={() => changeQuantity(item.id, -1)} aria-label={`Remove one ${item.name}`}><Minus size={13} /></button><span>{item.quantity}</span><button onClick={() => changeQuantity(item.id, 1)} aria-label={`Add one ${item.name}`}><Plus size={13} /></button></div>
                        <button className="remove-button" onClick={() => removeItem(item.id)} aria-label={`Remove ${item.name}`}><Trash2 size={15} /></button>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="drawer-summary">
                  <p><span>Subtotal</span><strong>₹{subtotal}</strong></p>
                  <p><span>Delivery</span><strong>{fee ? `₹${fee}` : 'FREE'}</strong></p>
                  {subtotal < 499 && <small>Add ₹{499 - subtotal} more for free delivery.</small>}
                  <p className="summary-total"><span>Total</span><strong>₹{subtotal + fee}</strong></p>
                  <button className="button button-lime checkout-button" onClick={goToCheckout}>Continue to checkout <span>→</span></button>
                  <p className="demo-note">Demo checkout · no payment will be taken</p>
                </div>
              </>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  )
}
