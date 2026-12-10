import { useState } from 'react'
import { motion } from 'framer-motion'
import { Plus } from 'lucide-react'
import { imageUrl } from '../data/products'
import { useCart } from '../hooks/useCart'

export default function ProductCard({ product, index = 0 }) {
  const [imageFailed, setImageFailed] = useState(false)
  const { addItem, items, changeQuantity } = useCart()
  const quantity = items.find((item) => item.id === product.id)?.quantity || 0
  const stock = Number.isInteger(product.stock) ? product.stock : 0

  return (
    <motion.article className="product-card" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(index * 0.025, 0.25), duration: 0.28 }}>
      <div className="product-image-wrap">
        {product.badge && <span className="discount-badge">{product.badge}</span>}
        {imageFailed ? (
          <div className="image-fallback" aria-label={product.name}>{product.name.split(' ').map((word) => word[0]).join('').slice(0, 2)}</div>
        ) : (
          <img src={imageUrl(product.image)} alt={product.name} loading="lazy" onError={() => setImageFailed(true)} />
        )}
      </div>
      <div className="product-copy">
        <span className="product-category">{product.category}</span>
        <h3>{product.name}</h3>
        <p>{product.detail}</p>
        <div className="product-bottom">
          <div className="price"><strong>₹{product.price}</strong>{product.originalPrice && <del>₹{product.originalPrice}</del>}</div>
          {quantity === 0 ? (
            <button className="add-button" onClick={() => addItem(product)} disabled={stock === 0} aria-label={`Add ${product.name} to cart`}>{stock === 0 ? 'Sold out' : <><Plus size={17} /> Add</>}</button>
          ) : (
            <div className="quantity-control" aria-label={`${quantity} ${product.name} in cart`}>
              <button onClick={() => changeQuantity(product.id, -1)} aria-label={`Remove one ${product.name}`}>−</button>
              <span>{quantity}</span>
              <button onClick={() => changeQuantity(product.id, 1)} disabled={quantity >= stock} aria-label={`Add one ${product.name}`}>+</button>
            </div>
          )}
        </div>
      </div>
    </motion.article>
  )
}
