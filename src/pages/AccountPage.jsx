import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Heart, LogOut, MapPin, Package, ShieldCheck, User } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import { useToast } from '../hooks/useToast'
import { useWishlist } from '../hooks/useWishlist'
import styles from './AccountPages.module.css'

export function AccountPage() {
  const { user, isAuthenticated, orders, signIn, signInDemo, signOut } = useAuth()
  const { count: wishlistCount } = useWishlist()
  const { showToast } = useToast()

  const [mode, setMode] = useState('signin')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  function handleSubmit(event) {
    event.preventDefault()
    if (!email.trim() || !email.includes('@')) {
      showToast('Please enter a valid email address.', 'error')
      return
    }
    if (password.length < 4) {
      showToast('Password should be at least 4 characters.', 'error')
      return
    }
    const signedUser = signIn({ email, name })
    showToast(`Welcome to EasyBuyy, ${signedUser.name}!`, 'success')
  }

  function handleDemoLogin() {
    const demo = signInDemo()
    showToast(`Signed in as ${demo.name} (Demo account)`, 'success')
  }

  function handleSignOut() {
    signOut()
    showToast('You have been signed out.', 'info')
  }

  if (!isAuthenticated) {
    return (
      <div className={`container ${styles.page}`}>
        <div className={styles.authCard}>
          <div className={styles.authIcon}>
            <User size={26} />
          </div>
          <h1>{mode === 'signin' ? 'Sign in to EasyBuyy' : 'Create your account'}</h1>
          <p className={styles.authSubtitle}>
            Track orders, save your delivery address, and sync your wishlist across visits.
          </p>

          <form onSubmit={handleSubmit} className={styles.authForm} noValidate>
            {mode === 'signup' && (
              <div className={styles.field}>
                <label htmlFor="acc-name">Full name</label>
                <input
                  id="acc-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Ada Okafor"
                />
              </div>
            )}

            <div className={styles.field}>
              <label htmlFor="acc-email">Email address</label>
              <input
                id="acc-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
              />
            </div>

            <div className={styles.field}>
              <label htmlFor="acc-pass">Password</label>
              <input
                id="acc-pass"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
              />
            </div>

            <button type="submit" className={styles.authSubmitBtn}>
              {mode === 'signin' ? 'Sign in' : 'Create account'}
            </button>
          </form>

          <div className={styles.divider}>
            <span>or try instantly</span>
          </div>

          <button
            type="button"
            onClick={handleDemoLogin}
            className={styles.demoBtn}
          >
            <ShieldCheck size={16} />
            One-click Demo Login (Ada Okafor)
          </button>

          <p className={styles.switchMode}>
            {mode === 'signin' ? "Don't have an account?" : 'Already have an account?'}{' '}
            <button
              type="button"
              onClick={() => setMode(mode === 'signin' ? 'signup' : 'signin')}
            >
              {mode === 'signin' ? 'Create one' : 'Sign in'}
            </button>
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className={`container ${styles.page}`}>
      <div className={styles.headerRow}>
        <div>
          <h1 className={styles.title}>Hello, {user.name}</h1>
          <p className={styles.subtitle}>{user.email}</p>
        </div>
        <button type="button" onClick={handleSignOut} className={styles.signOutBtn}>
          <LogOut size={15} />
          Sign out
        </button>
      </div>

      <div className={styles.dashboardGrid}>
        <Link to="/orders" className={styles.statCard}>
          <div className={styles.statIcon}>
            <Package size={20} />
          </div>
          <div>
            <strong>{orders.length}</strong>
            <span>Orders placed</span>
          </div>
        </Link>

        <Link to="/wishlist" className={styles.statCard}>
          <div className={styles.statIcon}>
            <Heart size={20} />
          </div>
          <div>
            <strong>{wishlistCount}</strong>
            <span>Wishlist items</span>
          </div>
        </Link>

        <div className={styles.statCard}>
          <div className={styles.statIcon}>
            <MapPin size={20} />
          </div>
          <div>
            <strong>{user.state}</strong>
            <span>Default delivery state</span>
          </div>
        </div>
      </div>

      <section className={styles.profileCard}>
        <h2>Saved delivery profile</h2>
        <dl className={styles.profileList}>
          <div>
            <dt>Full name</dt>
            <dd>{user.name}</dd>
          </div>
          <div>
            <dt>Phone number</dt>
            <dd>{user.phone}</dd>
          </div>
          <div>
            <dt>Street address</dt>
            <dd>{user.address}</dd>
          </div>
          <div>
            <dt>City / State</dt>
            <dd>
              {user.city}, {user.state}
            </dd>
          </div>
        </dl>
      </section>
    </div>
  )
}
