import { Link } from 'react-router-dom'
import { BadgeCheck, Factory } from 'lucide-react'
import { useLanguage } from '../context/language.jsx'

export default function ManufacturerCard({ company }) {
  const { language, t } = useLanguage()
  const products = (company.productsSummary || []).slice(0, 3).join(', ')

  return (
    <article className="company-card">
      <Link to={`/manufacturers/${company._id}`} className="company-image">
        <img src={company.image} alt="" loading="lazy" />
        <span className="image-label">{t.sectors.names[company.sector] || company.sector}</span>
      </Link>
      <div className="company-body">
        <div className="company-head">
          <h3><Link to={`/manufacturers/${company._id}`}>{company.name}</Link></h3>
          {company.verified && (
            <span className="verified-mark" title={t.manufacturers.verified}>
              <BadgeCheck size={17} />
            </span>
          )}
        </div>
        <p>{language === 'am' ? company.descriptionAm || company.description : company.description}</p>
        {products && (
          <div className="company-meta">
            <span><strong>{t.manufacturers.mainProducts}:</strong> {products}</span>
          </div>
        )}
        <div className="company-meta">
          <span><Factory size={14} />{company.shed || t.manufacturers.shed}</span>
          <span className={company.verified ? 'status-verified' : 'status-review'}>
            {company.verified ? t.manufacturers.verified : t.manufacturers.pending}
          </span>
        </div>
        <div className="card-footer">
          <Link className="button button-outline-dark" to={`/manufacturers/${company._id}`}>
            {t.manufacturers.viewProfile}
          </Link>
          <Link className="button button-navy" to={`/rfq?manufacturer=${company._id}`}>
            {t.manufacturers.requestQuote}
          </Link>
        </div>
      </div>
    </article>
  )
}
