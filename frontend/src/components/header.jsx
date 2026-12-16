import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { ChevronDown, Factory, Globe2, LogIn, Menu, X } from 'lucide-react'
import { useLanguage } from '../context/language.jsx'
import { useAuth } from '../context/auth.jsx'

export default function Header() {
  const { language, t, toggleLanguage } = useLanguage()
  const { user } = useAuth()
  const [open, setOpen] = useState(false)
  const location = useLocation()

  useEffect(() => setOpen(false), [location.pathname])

  const links = [
    ['/', t.nav.home],
    ['/about', t.nav.about],
    ['/manufacturers', t.nav.manufacturers],
    ['/suppliers', t.nav.suppliers],
    ['/products', t.nav.products],
    ['/rfq', t.nav.quote],
    ['/investment', t.nav.investment],
    ['/sheds', t.nav.sheds],
    ['/contact', t.nav.contact],
  ]

  return (
    <>
      <div className="utility-bar">
        <div className="container utility-inner">
          <span>
            <span className="utility-dot" />
            Bahir Dar Special Economic Zone
            <span className="utility-separator">·</span>
            Digital B2B Showcase
          </span>
          <span className="utility-note">{t.intro.manufacturers} · {t.intro.buyers} · {t.intro.suppliers} · {t.intro.investors}</span>
        </div>
      </div>
      <header className="site-header">
        <div className="container nav-row">
          <Link to="/" className="brand" aria-label="Bahir Dar SEZ home">
            <span className="brand-mark"><Factory size={21} strokeWidth={1.8} /></span>
            <span className="brand-type">
              <strong>{t.brand}</strong>
              <small>{t.brandSub}</small>
            </span>
          </Link>
          <button
            className="mobile-menu"
            type="button"
            onClick={() => setOpen(!open)}
            aria-label={open ? 'Close navigation' : 'Open navigation'}
          >
            {open ? <X /> : <Menu />}
          </button>
          <nav className={`main-nav ${open ? 'is-open' : ''}`} aria-label="Main navigation">
            {links.map(([href, label]) => (
              <NavLink key={href} to={href} end={href === '/'}>{label}</NavLink>
            ))}
            {user ? (
              <Link className="nav-login nav-login-in-menu" to="/dashboard">
                <LogIn size={15} /> {t.nav.dashboard}
              </Link>
            ) : (
              <Link className="nav-login nav-login-in-menu" to="/login">
                <LogIn size={15} /> {t.nav.signIn}
              </Link>
            )}
          </nav>
          <div className="nav-actions">
            <button className="language-toggle" type="button" onClick={toggleLanguage} aria-label={t.common.language}>
              <Globe2 size={16} />
              <span>{language === 'en' ? 'አማ' : 'EN'}</span>
              <ChevronDown size={13} />
            </button>
          </div>
        </div>
      </header>
    </>
  )
}
