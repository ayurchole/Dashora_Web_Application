import { useEffect, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowDown, ArrowRight, Clock3, Leaf, SearchX, Sparkles } from 'lucide-react'
import { useSearchParams } from 'react-router-dom'
import { categories, imageUrl } from '../data/products'
import ProductCard from '../components/ProductCard'
import { commerceRequest } from '../api/commerce'

function Hero() {
  return (
    <section className="hero-section">
      <div className="hero-content">
        <div className="eyebrow"><span className="eyebrow-icon"><Sparkles size={14} /></span> YOUR NEIGHBOURHOOD, ON THE MOVE</div>
        <h1>Everything you need.<br /><span>Before you even wait.</span></h1>
        <p>Fresh groceries and everyday favourites, picked with care and at your door in about 10 minutes.</p>
        <a className="button button-lime hero-cta" href="#products">Shop the good stuff <ArrowRight size={17} /></a>
        <div className="hero-proof"><span className="proof-avatars"><i>😊</i><i>🧑🏽‍🍳</i><i>👩🏻‍🌾</i></span><span><strong>Good mornings start here</strong><small>Fresh from nearby stores</small></span></div>
      </div>
      <div className="hero-visual">
        <div className="hero-orbit orbit-one" /><div className="hero-orbit orbit-two" />
        <motion.div className="hero-photo-frame" initial={{ opacity: 0, scale: 0.94, rotate: 2 }} animate={{ opacity: 1, scale: 1, rotate: 0 }} transition={{ duration: 0.7 }}>
          <img src={imageUrl('photo-1542838132-92c53300491e', 1000)} alt="A colourful selection of fresh produce" />
          <div className="photo-caption"><span>Picked fresh, just for you</span><Leaf size={17} /></div>
        </motion.div>
        <motion.div className="floating-badge delivery-badge" animate={{ y: [0, -7, 0] }} transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}><span className="badge-icon"><Clock3 size={18} /></span><span><strong>10 min</strong><small>doorstep delivery</small></span></motion.div>
        <motion.div className="floating-badge freshness-badge" animate={{ y: [0, 7, 0] }} transition={{ duration: 3.6, repeat: Infinity, ease: 'easeInOut' }}><span>🥬</span><strong>Picked today</strong></motion.div>
        <span className="hero-sparkle sparkle-a">✳</span><span className="hero-sparkle sparkle-b">✦</span>
      </div>
      <a className="hero-scroll" href="#categories"><ArrowDown size={14} /> A little goodness below</a>
    </section>
  )
}

function Categories({ categories: visibleCategories, selected, onSelect }) {
  return (
    <section className="categories-section section-wrap" id="categories">
      <div className="section-heading"><div><span className="section-kicker">A LITTLE BIT OF EVERYTHING</span><h2>Your everyday, sorted.</h2></div><p>Good things are just a tap away.</p></div>
      <div className="category-grid">
        {visibleCategories.map((category) => (
          <motion.button key={category.name} className={`category-card${selected === category.name ? ' selected' : ''}`} aria-pressed={selected === category.name} onClick={() => onSelect(selected === category.name ? '' : category.name)} style={{ '--category-color': category.color }} whileHover={{ y: -4 }} transition={{ duration: 0.16 }}>
            <span className="category-emoji">{category.emoji}</span><strong>{category.name}</strong><span className="category-arrow">↗</span>
          </motion.button>
        ))}
      </div>
    </section>
  )
}

function ProductSection({ visibleProducts, query, selectedCategory, onClear, loading, error, onRetry }) {
  const heading = query ? `Results for “${query}”` : selectedCategory || 'Popular Near You'
  return (
    <section className="products-section section-wrap" id="products">
      <div className="section-heading product-heading"><div><span className="section-kicker">{query || selectedCategory ? 'THE GOOD STUFF' : 'LOCAL FAVOURITES'}</span><h2>{heading}</h2></div><span className="results-count">{visibleProducts.length} handpicked finds</span></div>
      {loading ? <div className="empty-results" aria-live="polite"><p>Loading the latest catalogue…</p></div> : error ? (
        <div className="empty-results" role="alert"><h3>Catalogue unavailable</h3><p>{error}</p><button className="text-button" onClick={onRetry}>Try again <ArrowRight size={15} /></button></div>
      ) : visibleProducts.length ? <div className="product-grid">{visibleProducts.map((product, index) => <ProductCard key={product.id} product={product} index={index} />)}</div> : (
        <div className="empty-results"><SearchX size={32} /><h3>Nothing on this shelf yet</h3><p>Try a different search or browse all of our fresh picks.</p><button className="text-button" onClick={onClear}>Show all products <ArrowRight size={15} /></button></div>
      )}
    </section>
  )
}

function PromoBanner() {
  return (
    <section className="promo-banner section-wrap">
      <div className="promo-copy"><span className="section-kicker">A GOOD DAY STARTS FRESH</span><h2>Fresh picks.<br />Crazy quick delivery.</h2><p>Your neighbourhood's best, brought straight to your doorstep.</p><a href="#products" className="promo-link">Find your favourites <ArrowRight size={16} /></a></div>
      <div className="promo-visual"><img src={imageUrl('photo-1540420773420-3366772f4999', 680)} alt="Fresh salad ingredients" /><span className="promo-sticker">FRESH<br />EVERY DAY</span></div>
    </section>
  )
}

export default function Home() {
  const [searchParams, setSearchParams] = useSearchParams()
  const query = searchParams.get('q') || ''
  const [selectedCategory, setSelectedCategory] = useState('')
  const [products, setProducts] = useState([])
  const [loadingProducts, setLoadingProducts] = useState(true)
  const [catalogueError, setCatalogueError] = useState('')
  const [catalogueReload, setCatalogueReload] = useState(0)

  useEffect(() => {
    let active = true
    commerceRequest('products')
      .then((result) => {
        if (active) {
          setProducts(result.products)
          setCatalogueError('')
        }
      })
      .catch((error) => {
        if (active) setCatalogueError(error.message)
      })
      .finally(() => { if (active) setLoadingProducts(false) })
    return () => { active = false }
  }, [catalogueReload])

  const visibleCategories = useMemo(() => {
    const known = new Set(categories.map((category) => category.name))
    const added = [...new Set(products.map((product) => product.category))]
      .filter((name) => !known.has(name))
      .map((name) => ({ name, emoji: '🛒', color: '#edf2e8' }))
    return [...categories, ...added]
  }, [products])

  const visibleProducts = useMemo(() => {
    const normalized = query.trim().toLowerCase()
    return products.filter((product) => {
      const matchesSearch = !normalized || `${product.name} ${product.category} ${product.detail}`.toLowerCase().includes(normalized)
      return matchesSearch && (!selectedCategory || product.category === selectedCategory)
    })
  }, [products, query, selectedCategory])
  const clearFilters = () => { setSearchParams({}); setSelectedCategory('') }

  return (
    <main>
      <Hero />
      <div className="ticker"><span>GOOD FOOD, GOOD MOOD</span><b>✳</b><span>FRESHNESS MEETS SPEED</span><b>✳</b><span>YOUR LOCAL FAVOURITES</span><b>✳</b><span>GOOD FOOD, GOOD MOOD</span></div>
      <Categories categories={visibleCategories} selected={selectedCategory} onSelect={setSelectedCategory} />
      <ProductSection visibleProducts={visibleProducts} query={query} selectedCategory={selectedCategory} onClear={clearFilters} loading={loadingProducts} error={catalogueError} onRetry={() => { setLoadingProducts(true); setCatalogueReload((value) => value + 1) }} />
      <PromoBanner />
    </main>
  )
}
