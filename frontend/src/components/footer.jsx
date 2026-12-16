import { Link } from 'react-router-dom'
import { Factory, Globe2 } from 'lucide-react'
import { useLanguage } from '../context/language.jsx'
import { sectors } from '../services/api.js'

export default function Footer() {
  const { language, t, toggleLanguage } = useLanguage()

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-main">
          <div className="footer-brand">
            <Link to="/" className="brand">
              <span className="brand-mark"><Factory size={20} /></span>
              <span className="brand-type">
                <strong>{t.brand}</strong>
                <small>{t.brandSub}</small>
              </span>
            </Link>
            <p>{t.footer.about}</p>
            <span className="footer-qualifier">{t.footer.qualifier}</span>
          </div>
          <div className="footer-links">
            <strong>{t.footer.navigate}</strong>
            <Link to="/about">{t.nav.about}</Link>
            <Link to="/manufacturers">{t.nav.manufacturers}</Link>
            <Link to="/suppliers">{t.nav.suppliers}</Link>
            <Link to="/products">{t.nav.products}</Link>
            <Link to="/rfq">{t.nav.quote}</Link>
            <Link to="/investment">{t.nav.investment}</Link>
            <Link to="/sheds">{t.nav.sheds}</Link>
            <Link to="/contact">{t.nav.contact}</Link>
          </div>
          <div className="footer-links">
            <strong>{t.footer.sectors}</strong>
            {sectors.map((sector) => (
              <Link key={sector} to={`/manufacturers?sector=${encodeURIComponent(sector)}`}>
                {t.sectors.names[sector]}
              </Link>
            ))}
            <Link to="/factory/lake-tana-textile-studio">{t.nav.factorySite}</Link>
          </div>
          <div className="footer-contact">
            <strong>{t.footer.contact}</strong>
            <span>{t.footer.location}</span>
            <span>{t.footer.pendingContact}</span>
            <button className="language-toggle footer-language" type="button" onClick={toggleLanguage}>
              <Globe2 size={15} />
              {language === 'en' ? 'English · አማርኛ' : 'አማርኛ · English'}
            </button>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} {t.footer.copyright}</span>
          <span>{t.footer.complement}</span>
        </div>
      </div>
    </footer>
  )
}
