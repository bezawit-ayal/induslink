import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, BadgeCheck, Check, Factory, ShieldCheck } from 'lucide-react'
import { useLanguage } from '../context/language.jsx'
import { api } from '../services/api.js'
import ProductCard from '../components/product-card.jsx'
import SectionTitle from '../components/section-title.jsx'
import EmptyState from '../components/empty-state.jsx'

export default function ManufacturerProfile() {
  const { id } = useParams()
  const { language, t } = useLanguage()
  const [company, setCompany] = useState(null)
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    Promise.all([
      api(`/manufacturers/${id}`),
      api(`/manufacturers/${id}/products`),
    ])
      .then(([maker, catalog]) => {
        setCompany(maker)
        setProducts(catalog)
      })
      .catch(() => {
        setCompany(null)
        setProducts([])
      })
      .finally(() => setLoading(false))
  }, [id])

  if (loading) {
    return <main className="container content-page"><p>{t.common.loading}</p></main>
  }

  if (!company) {
    return (
      <main className="container content-page">
        <EmptyState title={t.common.notFound} text={t.manufacturers.text} />
        <Link to="/manufacturers" className="text-link">
          <ArrowLeft size={16} /> {t.common.back}
        </Link>
      </main>
    )
  }

  return (
    <>
      <section className="profile-hero">
        <img src={company.image} alt="" />
        <div className="profile-overlay" />
        <div className="container profile-hero-content">
          <Link to="/manufacturers" className="back-link">
            <ArrowLeft size={15} /> {t.nav.manufacturers}
          </Link>
          <div className="eyebrow">{company.sector}</div>
          <h1>{company.name}</h1>
          <p>{language === 'am' ? company.descriptionAm || company.description : company.description}</p>
          <div className="profile-badges">
            {company.verified ? (
              <span className="status-verified"><BadgeCheck size={15} /> {t.manufacturers.verified}</span>
            ) : (
              <span className="status-review">{t.manufacturers.pending}</span>
            )}
            <span><Factory size={15} />{company.shed}</span>
            {company.demo && <span className="demo-tag">{t.manufacturers.demo}</span>}
          </div>
        </div>
      </section>

      <main className="container content-page profile-layout">
        <div className="profile-main">
          <div className="eyebrow">{t.manufacturers.companyInformation}</div>
          <h2>{t.manufacturers.manufacturingInformation}</h2>
          <p>{company.description}</p>
          <div className="capability-list">
            {(company.capabilities || []).map((item) => (
              <span key={item}><Check size={15} />{item}</span>
            ))}
          </div>

          {(company.photographs || []).length > 1 && (
            <div className="photo-strip">
              {company.photographs.map((src) => (
                <img key={src} src={src} alt="" loading="lazy" />
              ))}
            </div>
          )}

          <div className="profile-section">
            <SectionTitle
              eyebrow={t.products.eyebrow}
              title={t.dashboard.catalog}
              link={`/products?manufacturer=${company._id}`}
              linkLabel={t.nav.products}
            />
            {products.length ? (
              <div className="product-grid">
                {products.map((item) => (
                  <ProductCard key={item._id} product={item} company={company} />
                ))}
              </div>
            ) : (
              <p className="muted">{t.manufacturers.productPending}</p>
            )}
          </div>
        </div>

        <aside className="profile-aside">
          <div className="aside-heading">
            <h3>{t.manufacturers.companyInformation}</h3>
            <ShieldCheck size={18} />
          </div>
          <dl>
            <div><dt>{t.dashboard.sector}</dt><dd>{t.sectors.names[company.sector] || company.sector}</dd></div>
            <div><dt>{t.manufacturers.shed}</dt><dd>{company.shed || '—'}</dd></div>
            <div><dt>{t.sheds.location}</dt><dd>{company.location || t.brand}</dd></div>
            <div><dt>{t.dashboard.productionCapacity}</dt><dd>{company.capacity || t.manufacturers.toBeConfirmed}</dd></div>
            <div><dt>{t.manufacturers.mainProducts}</dt><dd>{(company.productsSummary || []).join(', ') || '—'}</dd></div>
            <div><dt>{t.dashboard.certifications}</dt><dd>{(company.certifications || []).join(', ')}</dd></div>
            <div><dt>{t.manufacturers.exportStandards}</dt><dd>{(company.standards || []).join(', ')}</dd></div>
            <div><dt>{t.dashboard.businessEmail}</dt><dd>{company.contact?.email || '—'}</dd></div>
            <div><dt>{t.manufacturers.phone}</dt><dd>{company.contact?.phone || '—'}</dd></div>
            <div><dt>{t.manufacturers.salesRepresentative}</dt><dd>{company.contact?.representative || '—'}</dd></div>
            {company.contact?.website && (
              <div>
                <dt>Corporate website</dt>
                <dd>
                  <Link to={company.contact.website.startsWith('/') ? company.contact.website : '#'}>
                    {company.contact.website}
                  </Link>
                </dd>
              </div>
            )}
          </dl>
          <Link className="button button-navy button-full" to={`/rfq?manufacturer=${company._id}`}>
            {t.manufacturers.requestQuote} <ArrowRight size={16} />
          </Link>
          <p className="aside-caption">
            Your enquiry goes directly to the manufacturer. No purchase or payment is made on this site.
          </p>
        </aside>
      </main>
    </>
  )
}
