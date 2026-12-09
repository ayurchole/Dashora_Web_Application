import { useEffect, useMemo, useState } from 'react'
import { CartContext } from './CartState'

const STORAGE_KEY = 'dashora-cart-v1'

function readCart() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]')
    return Array.isArray(saved) ? saved.filter((item) => item?.id && Number.isInteger(item.quantity) && item.quantity > 0) : []
  } catch {
    return []
  }
}

export function CartProvider({ children }) {
  const [items, setItems] = useState(readCart)

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
  }, [items])

  const value = useMemo(() => {
    const addItem = (product) => setItems((current) => {
      const existing = current.find((item) => item.id === product.id)
      return existing
        ? current.map((item) => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item)
        : [...current, { ...product, quantity: 1 }]
    })
    const changeQuantity = (id, amount) => setItems((current) =>
      current.flatMap((item) => item.id === id
        ? (item.quantity + amount > 0 ? [{ ...item, quantity: item.quantity + amount }] : [])
        : [item]),
    )
    const removeItem = (id) => setItems((current) => current.filter((item) => item.id !== id))
    const clearCart = () => setItems([])

    return {
      items,
      addItem,
      changeQuantity,
      removeItem,
      clearCart,
      itemCount: items.reduce((total, item) => total + item.quantity, 0),
      subtotal: items.reduce((total, item) => total + item.price * item.quantity, 0),
    }
  }, [items])

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}
