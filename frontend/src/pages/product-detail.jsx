import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, BadgeCheck, Factory, FileText } from 'lucide-react'
import { useLanguage } from '../context/language.jsx'
import { api } from '../services/api.js'
import EmptyState from '../components/empty-state.jsx'

export default function ProductDetail() {
  const { id } = useParams()
  const { language, t } = useLanguage()
  const [product, setProduct] = useState(null)
  const [company, setCompany] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    api(`/products/${id}`)
      .then(async (item) => {
        setProduct(item)
        if (item) {
          const maker = await api(`/manufacturers/${item.manufacturerId || item.manufacturer}`)
          setCompany(maker)
        }
      })
      .catch(() => {
        setProduct(null)
        setCompany(null)
      })
      .finally(() => setLoading(false))
  }, [id])

  if (loading) {
    return <main className="container content-page"><p>{t.common.loading}</p></main>
  }

  if (!product) {
    return (
      <main className="container content-page">
        <EmptyState title={t.common.notFound} text={t.products.text} />
        <Link className="text-link" to="/products"><ArrowLeft size={16} /> {t.common.back}</Link>
      </main>
    )
  }

  const manufacturerId = company?._id || product.manufacturerId || product.manufacturer

  return (
    <main className="container content-page product-detail">
      <Link to="/products" className="back-link">
        <ArrowLeft size={15} /> {t.nav.products}
      </Link>
      <div className="detail-grid">
        <div className="detail-photo">
          <img src={product.image} alt={product.name} />
        </div>
        <div className="detail-copy">
          <div className="eyebrow">{product.sector} / {product.category}</div>
          <h1>{product.name}</h1>
          <p className="lead">{language === 'am' ? product.descriptionAm || product.description : product.description}</p>
          {company && (
            <Link to={`/manufacturers/${company._id}`} className="detail-maker">
              <Factory size={17} />
              {company.name}
              {company.verified && <BadgeCheck size={15} />}
            </Link>
          )}
          <div className="detail-facts">
            <div>
              <span>{t.products.moq}</span>
              <strong>{product.moq || t.manufacturers.contactManufacturer}</strong>
            </div>
            <div>
              <span>{t.dashboard.productionCapacity}</span>
              <strong>{product.capacity || t.products.onRequest}</strong>
            </div>
          </div>
          <Link
            className="button button-navy"
            to={`/rfq?manufacturer=${manufacturerId}&product=${product._id}`}
          >
            {t.manufacturers.requestQuote} <ArrowRight size={16} />
          </Link>
          <small className="detail-help">{t.products.buyerEnquiryNote}</small>
        </div>
      </div>
      <div className="specs-grid">
        <div>
          <div className="eyebrow">{t.products.technicalInformation}</div>
          <h2>{t.products.specifications}</h2>
          <dl className="spec-list">
            {Object.entries(product.specifications || {}).map(([key, value]) => (
              <div key={key}><dt>{key}</dt><dd>{value}</dd></div>
            ))}
          </dl>
        </div>
        <div>
          <div className="eyebrow">{t.products.compliance}</div>
          <h2>{t.products.standardsCertifications}</h2>
          <p>{(product.certifications || [t.products.detailsPending]).join(', ')}</p>
          <p>{(product.standards || [t.products.standardsPending]).join(', ')}</p>
          <div className="document-card">
            <FileText size={22} />
            <div>
              <strong>{t.products.specificationSheet}</strong>
              <span>{product.document || t.products.documentPending}</span>
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}
