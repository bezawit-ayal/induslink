import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeft, ArrowRight, Check, Factory, FileText, Mail, Phone, Send,
} from 'lucide-react'
import { useLanguage } from '../../context/language.jsx'
import { api } from '../../services/api.js'
import EmptyState from '../../components/empty-state.jsx'

export default function FactorySite() {
  const { slug } = useParams()
  const { language, t } = useLanguage()
  const [company, setCompany] = useState(null)
  const [products, setProducts] = useState([])
  const [section, setSection] = useState('home')
  const [status, setStatus] = useState('')
  const [form, setForm] = useState({
    buyerName: '', buyerCompany: '', buyerEmail: '', buyerPhone: '', country: '',
    quantity: '', specifications: '', destination: '', sample: false, requirements: '', product: '',
  })

  useEffect(() => {
    api(`/manufacturers/${slug}`)
      .then(async (maker) => {
        setCompany(maker)
        if (maker?._id) {
          const catalog = await api(`/manufacturers/${maker._id}/products`)
          setProducts(catalog)
        }
      })
      .catch(() => setCompany(null))
  }, [slug])

  if (!company) {
    return (
      <main className="factory-site">
        <div className="container content-page">
          <EmptyState title={t.common.notFound} text="This factory website example could not be loaded." />
          <Link to="/" className="text-link"><ArrowLeft size={16} /> {t.factory.backToPark}</Link>
        </div>
      </main>
    )
  }

  const nav = [
    ['home', t.factory.home],
    ['about', t.factory.about],
    ['products', t.factory.products],
    ['capacity', t.factory.capacity],
    ['certifications', t.factory.certifications],
    ['investors', t.factory.investors],
    ['quote', t.factory.quote],
    ['contact', t.factory.contact],
  ]

  async function submitQuote(event) {
    event.preventDefault()
    setStatus('')
    try {
      const selected = products.find((item) => item._id === form.product)
      await api('/rfqs', {
        method: 'POST',
        body: {
          ...form,
          manufacturer: company._id,
          productName: selected?.name || '',
        },
      })
      setStatus(t.rfq.success)
      setForm({
        buyerName: '', buyerCompany: '', buyerEmail: '', buyerPhone: '', country: '',
        quantity: '', specifications: '', destination: '', sample: false, requirements: '', product: '',
      })
    } catch (error) {
      setStatus(error.message)
    }
  }

  return (
    <div className="factory-site">
      <header className="factory-header">
        <div className="container factory-nav-row">
          <div className="factory-brand">
            <span className="brand-mark"><Factory size={20} /></span>
            <div>
              <strong>{company.name}</strong>
              <small>{t.sectors.names[company.sector] || company.sector}</small>
            </div>
          </div>
          <nav className="factory-nav">
            {nav.map(([id, label]) => (
              <button
                key={id}
                type="button"
                className={section === id ? 'active' : ''}
                onClick={() => setSection(id)}
              >
                {label}
              </button>
            ))}
          </nav>
          <Link className="button button-outline-dark factory-back" to="/">
            <ArrowLeft size={14} /> {t.factory.backToPark}
          </Link>
        </div>
      </header>

      {section === 'home' && (
        <section className="factory-hero">
          <img src={company.image} alt="" />
          <div className="factory-hero-copy container">
            <div className="eyebrow">{t.sectors.names[company.sector] || company.sector}</div>
            <h1>{company.name}</h1>
            <p>{language === 'am' ? company.descriptionAm || company.description : company.description}</p>
            <div className="hero-actions">
              <button className="button button-gold" type="button" onClick={() => setSection('products')}>
                {t.factory.products} <ArrowRight size={16} />
              </button>
              <button className="button button-outline" type="button" onClick={() => setSection('quote')}>
                {t.factory.quote}
              </button>
            </div>
          </div>
        </section>
      )}

      <main className="container factory-main">
        {section === 'about' && (
          <section>
            <div className="eyebrow">{t.factory.about}</div>
            <h2>{company.name}</h2>
            <p className="lead">{language === 'am' ? company.descriptionAm || company.description : company.description}</p>
            <p>Factory shed: {company.shed}</p>
            <p>{t.sheds.location}: {company.location || t.brand}</p>
            <div className="capability-list">
              {(company.capabilities || []).map((item) => (
                <span key={item}><Check size={15} />{item}</span>
              ))}
            </div>
          </section>
        )}

        {section === 'products' && (
          <section>
            <div className="eyebrow">{t.factory.products}</div>
            <h2>{t.dashboard.catalog}</h2>
            <div className="product-grid">
              {products.map((product) => (
                <article className="product-card" key={product._id}>
                  <div className="product-image">
                    <img src={product.image} alt="" />
                    <span>{product.category}</span>
                  </div>
                  <div className="product-body">
                    <h3>{product.name}</h3>
                    <p>{language === 'am' ? product.descriptionAm || product.description : product.description}</p>
                    <div className="product-meta">
                      <span>{t.products.moq}</span>
                      <strong>{product.moq || '—'}</strong>
                    </div>
                    <button className="button button-navy" type="button" onClick={() => {
                      setForm((current) => ({ ...current, product: product._id }))
                      setSection('quote')
                    }}>
                      {t.factory.quote}
                    </button>
                  </div>
                </article>
              ))}
            </div>
            <div className="document-card" style={{ marginTop: 24 }}>
              <FileText size={22} />
              <div>
                <strong>{t.factory.catalogPdf}</strong>
                <span>{t.factory.catalogNote}</span>
              </div>
            </div>
          </section>
        )}

        {section === 'capacity' && (
          <section>
            <div className="eyebrow">{t.factory.capacity}</div>
            <h2>{t.dashboard.productionCapacity}</h2>
            <p className="lead">{company.capacity}</p>
            <ul className="intro-list">
              {(company.capabilities || []).map((item) => <li key={item}>{item}</li>)}
            </ul>
          </section>
        )}

        {section === 'certifications' && (
          <section>
            <div className="eyebrow">{t.factory.certifications}</div>
            <h2>{t.factory.certificationsCompliance}</h2>
            <p>{t.factory.certificationNote}</p>
            <ul className="intro-list">
              {(company.certifications || []).map((item) => <li key={item}>{item}</li>)}
              {(company.standards || []).map((item) => <li key={item}>{item}</li>)}
            </ul>
          </section>
        )}

        {section === 'investors' && (
          <section>
            <div className="eyebrow">{t.factory.investors}</div>
            <h2>{t.factory.investors}</h2>
            <p className="lead">
              {t.factory.investorText}
            </p>
            <p>{t.factory.sectorFocus}: {t.sectors.names[company.sector] || company.sector}</p>
            <p>{t.factory.facility}: {company.shed}</p>
          </section>
        )}

        {(section === 'quote' || section === 'contact') && (
          <section className="factory-contact-grid">
            <div>
              <div className="eyebrow">{section === 'quote' ? t.factory.quote : t.factory.contact}</div>
              <h2>{section === 'quote' ? t.rfq.title : t.contact.title}</h2>
              <p>{language === 'am' ? company.descriptionAm || company.description : company.description}</p>
              <div className="contact-item">
                <span><Mail size={18} /></span>
                <div><strong>Email</strong><small>{company.contact?.email}</small></div>
              </div>
              <div className="contact-item">
                <span><Phone size={18} /></span>
                <div><strong>Phone</strong><small>{company.contact?.phone}</small></div>
              </div>
              <p>Sales representative: {company.contact?.representative}</p>
            </div>
            <form className="contact-form" onSubmit={submitQuote}>
              <h3>{t.rfq.submit}</h3>
              {status && <div className="form-alert success">{status}</div>}
              <label>{t.rfq.fullName}<input required value={form.buyerName} onChange={(e) => setForm({ ...form, buyerName: e.target.value })} /></label>
              <label>{t.rfq.company}<input value={form.buyerCompany} onChange={(e) => setForm({ ...form, buyerCompany: e.target.value })} /></label>
              <label>{t.rfq.email}<input required type="email" value={form.buyerEmail} onChange={(e) => setForm({ ...form, buyerEmail: e.target.value })} /></label>
              <label>{t.rfq.product}
                <select value={form.product} onChange={(e) => setForm({ ...form, product: e.target.value })}>
                  <option value="">{t.dashboard.generalEnquiry}</option>
                  {products.map((item) => <option key={item._id} value={item._id}>{item.name}</option>)}
                </select>
              </label>
              <label>{t.rfq.quantity}<input required value={form.quantity} onChange={(e) => setForm({ ...form, quantity: e.target.value })} /></label>
              <label>{t.rfq.specs}<textarea rows={3} value={form.specifications} onChange={(e) => setForm({ ...form, specifications: e.target.value })} /></label>
              <button className="button button-navy" type="submit">{t.rfq.submit} <Send size={15} /></button>
            </form>
          </section>
        )}

        {section === 'home' && (
          <section className="factory-home-blocks">
            <div>
              <div className="eyebrow">{t.factory.about}</div>
              <h2>{t.factory.corporateProfile}</h2>
              <p>{language === 'am' ? company.descriptionAm || company.description : company.description}</p>
              <button className="button button-outline-dark" type="button" onClick={() => setSection('about')}>
                {t.common.learnMore} <ArrowRight size={14} />
              </button>
            </div>
            <div>
              <div className="eyebrow">{t.factory.products}</div>
              <h2>{products.length} {t.factory.listedProducts}</h2>
              <p>{t.factory.catalogText}</p>
              <button className="button button-navy" type="button" onClick={() => setSection('products')}>
                {t.factory.products} <ArrowRight size={14} />
              </button>
            </div>
          </section>
        )}
      </main>

      <footer className="factory-footer">
        <div className="container">
          <strong>{company.name}</strong>
          <span>{t.factory.footerNote}</span>
          <Link className="button button-navy" to={`/manufacturers/${company._id}`}>{t.factory.viewPortalProfile}</Link>
        </div>
      </footer>
    </div>
  )
}
