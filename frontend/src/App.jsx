
import { useState } from 'react'
import Auth from './components/Auth'
import Dashboard from './components/Dashboard'
import './App.css'

const categories = [
  { icon: '🏺', name: 'Pottery & Clay', count: '120+ Artisans' },
  { icon: '🧵', name: 'Tailoring', count: '85+ Artisans' },
  { icon: '🪡', name: 'Handicrafts', count: '95+ Artisans' },
  { icon: '👞', name: 'Footwear Repair', count: '60+ Artisans' },
  { icon: '🎨', name: 'Painting', count: '75+ Artisans' },
  { icon: '🪑', name: 'Furniture', count: '50+ Artisans' },
]

const products = [
  { id: 1, emoji: '🏺', name: 'Handcrafted Terracotta Vase', artisan: 'Ramesh Kumar', price: 450, category: 'Pottery & Clay', color: 'product-peach' },
  { id: 2, emoji: '👜', name: 'Traditional Jute Bag', artisan: 'Meena Devi', price: 650, category: 'Handicrafts', color: 'product-green' },
  { id: 3, emoji: '🧵', name: 'Handwoven Cotton Dupatta', artisan: 'Sunita Sharma', price: 899, category: 'Tailoring', color: 'product-yellow' },
  { id: 4, emoji: '🪔', name: 'Decorative Clay Diyas', artisan: 'Amit Prajapati', price: 299, category: 'Pottery & Clay', color: 'product-pink' },
]

function App() {
  const [search, setSearch] = useState('')

  const [showAuth, setShowAuth] = useState(false)
  const [authMode, setAuthMode] = useState('login')
  const [currentUser, setCurrentUser] = useState(
    JSON.parse(localStorage.getItem('hunarhub_user') || 'null')
  )

  const filteredProducts = products.filter((product) =>
    `${product.name} ${product.artisan} ${product.category}`
      .toLowerCase()
      .includes(search.toLowerCase())
  )

      if (currentUser) {
        return (
          <Dashboard
            user={currentUser}
            onUserUpdate={(updatedUser) => {
              setCurrentUser(updatedUser)
              localStorage.setItem(
                'hunarhub_user',
                JSON.stringify(updatedUser)
              )
            }}
            onLogout={() => {
              localStorage.removeItem('hunarhub_token')
              localStorage.removeItem('hunarhub_user')
              setCurrentUser(null)
            }}
          />
        )
      }

  return (
    <div className="app">
      <div className="top-bar">
        Discover local talent. Support local businesses.
      </div>

      <header className="navbar">
        <a className="brand" href="#">
          <span className="brand-icon">✦</span>
          Hunar<span>Hub</span>
        </a>

        <nav>
          <a href="#home">Home</a>
          <a href="#categories">Categories</a>
          <a href="#products">Marketplace</a>
          <a href="#artisans">Artisans</a>
        </nav>

        <div className="nav-actions">
  {currentUser ? (
  <>
    <button className="login-btn">
      Hi, {currentUser.name}
    </button>

    <button
      className="signup-btn"
      onClick={() => {
        localStorage.removeItem('hunarhub_token')
        localStorage.removeItem('hunarhub_user')
        setCurrentUser(null)
      }}
    >
      Logout
    </button>
  </>
) : (
    <>
      <button
        className="login-btn"
        onClick={() => {
          setAuthMode('login')
          setShowAuth(true)
        }}
      >
        Log In
      </button>

      <button
        className="signup-btn"
        onClick={() => {
          setAuthMode('register')
          setShowAuth(true)
        }}
      >
        Join HunarHub
      </button>
    </>
  )}
</div>
      </header>

      <main>
        <section className="hero-section" id="home">
          <div className="hero-content">
            <span className="eyebrow">✦ CELEBRATING LOCAL TALENT</span>
            <h1>
              Every Skill Has a Story.
              <br />
              Every Artisan Has a <span>Future.</span>
            </h1>
            <p>
              Discover talented local artisans, explore handmade treasures
              and support the people who keep traditional skills alive.
            </p>

            <div className="hero-buttons">
              <a href="#products" className="primary-btn">
                Explore Marketplace →
              </a>
              <a href="#artisans" className="secondary-btn">
                Become an Artisan
              </a>
            </div>

            <div className="hero-stats">
              <div><strong>500+</strong><small>Local Artisans</small></div>
              <div><strong>1,200+</strong><small>Unique Products</small></div>
              <div><strong>25+</strong><small>Skill Categories</small></div>
            </div>
          </div>

          <div className="hero-art">
            <div className="hero-circle"></div>
            <div className="craft-card craft-main">
              <span>🏺</span>
              <strong>Made with hands</strong>
              <small>Created with love</small>
            </div>
            <div className="floating-card floating-one">🧵 Handmade with care</div>
            <div className="floating-card floating-two">🌿 Support local artisans</div>
            <div className="hero-decoration">✳</div>
          </div>
        </section>

        <section className="trust-strip">
          <span>✦ Authentic Handmade Products</span>
          <span>✦ Skilled Local Artisans</span>
          <span>✦ Community Driven Marketplace</span>
        </section>

        <section className="section categories-section" id="categories">
          <div className="section-heading">
            <div>
              <span className="eyebrow">EXPLORE BY SKILL</span>
              <h2>Discover Their <span>Craft</span></h2>
              <p>Find the right skill and connect with talented people.</p>
            </div>
            <a href="#products" className="text-link">Explore all →</a>
          </div>

          <div className="category-grid">
            {categories.map((category) => (
              <div className="category-card" key={category.name}>
                <div className="category-icon">{category.icon}</div>
                <h3>{category.name}</h3>
                <p>{category.count}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="section products-section" id="products">
          <div className="section-heading">
            <div>
              <span className="eyebrow">MADE BY LOCAL HANDS</span>
              <h2>Handpicked <span>For You</span></h2>
              <p>Unique creations made by talented local artisans.</p>
            </div>
          </div>

          <div className="search-box">
            <span>⌕</span>
            <input
              type="text"
              placeholder="Search products, artisans or skills..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="product-grid">
            {filteredProducts.length > 0 ? filteredProducts.map((product) => (
              <article className="product-card" key={product.id}>
                <div className={`product-image ${product.color}`}>
                  <span>{product.emoji}</span>
                  <span className="handmade-tag">Handmade</span>
                </div>
                <div className="product-info">
                  <small>{product.category}</small>
                  <h3>{product.name}</h3>
                  <p>By {product.artisan}</p>
                  <div className="product-bottom">
                    <strong>₹{product.price}</strong>
                    <button aria-label={`View ${product.name}`}>View →</button>
                  </div>
                </div>
              </article>
            )) : (
              <p className="no-results">No matching products found.</p>
            )}
          </div>
        </section>

        <section className="artisan-section" id="artisans">
          <div>
            <span className="eyebrow">YOUR SKILL MATTERS</span>
            <h2>Have a Skill? Turn It Into an Opportunity.</h2>
            <p>
              Join HunarHub, showcase your work, connect with customers
              and grow your local business.
            </p>
            <button className="light-btn">Join as an Artisan →</button>
          </div>
          <div className="artisan-art">🧑‍🎨</div>
        </section>

        <section className="section values-section">
          <div className="section-heading centered">
            <span className="eyebrow">WHY HUNARHUB</span>
            <h2>Growing Together, <span>Locally</span></h2>
          </div>
          <div className="values-grid">
            <div><span>🤝</span><h3>Community First</h3><p>Connecting customers with talented local people.</p></div>
            <div><span>🌱</span><h3>Empowering Skills</h3><p>Helping traditional skills find new opportunities.</p></div>
            <div><span>❤️</span><h3>Meaningful Support</h3><p>Every purchase helps a local entrepreneur grow.</p></div>
          </div>
        </section>
      </main>

      <footer className="footer">
        <a className="brand footer-brand" href="#">
          <span className="brand-icon">✦</span>
          Hunar<span>Hub</span>
        </a>
        <p>Bringing Local Skills to the Digital World.</p>
        <small>© 2026 HunarHub. All rights reserved.</small>
            </footer>

      {showAuth && (
        <Auth
          mode={authMode}
          onClose={() => setShowAuth(false)}
          onLoginSuccess={(user) => {
            setCurrentUser(user)
            setShowAuth(false)
          }}
        />
      )}
    </div>
  )
}

export default App
