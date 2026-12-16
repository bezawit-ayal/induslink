import { Link } from 'react-router-dom'
import { Factory } from 'lucide-react'
import { useLanguage } from '../context/language.jsx'

export default function ProductCard({ product, company }) {
  const { language, t } = useLanguage()
  const makerName = company?.name || '—'
  const manufacturerId = product.manufacturerId || product.manufacturer

  return (
    <article className="product-card">
      <Link to={`/products/${product._id}`} className="product-image">
        <img src={product.image} alt="" loading="lazy" />
        <span>{t.sectors.names[product.sector] || product.category || product.sector}</span>
      </Link>
      <div className="product-body">
        <div className="product-maker"><Factory size={14} />{makerName}</div>
        <h3><Link to={`/products/${product._id}`}>{product.name}</Link></h3>
        <p>{language === 'am' ? product.descriptionAm || product.description : product.description}</p>
        <div className="product-meta">
          <span>{t.products.moq}</span>
          <strong>{product.moq || '—'}</strong>
        </div>
        <div className="card-footer">
          <Link className="button button-outline-dark" to={`/products/${product._id}`}>
            {t.products.viewProduct}
          </Link>
          <Link
            className="button button-navy"
            to={`/rfq?manufacturer=${manufacturerId}&product=${product._id}`}
          >
            {t.manufacturers.requestQuote}
          </Link>
        </div>
      </div>
    </article>
  )
}
