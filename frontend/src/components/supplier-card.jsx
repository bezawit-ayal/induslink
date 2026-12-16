import { Link } from 'react-router-dom'
import { BadgeCheck, Bookmark, MapPin, PackageCheck } from 'lucide-react'
import { useLanguage } from '../context/language.jsx'

export default function SupplierCard({ supplier, saved, onSave }) {
  const { language, t } = useLanguage()
  const materials = supplier.materials || []
  const subdivisions = (supplier.materialCategories || []).flatMap((category) => (category.subdivisions || []).map((item) => ({ ...item, category: category.name })))
  const subdivisionList = (supplier.materialCategories || []).flatMap((category) => (category.subdivisions || []).map((item) => ({ ...item, category: category.name })))
  const latest = (subdivisionList.length ? subdivisionList : materials).reduce((latestItem, item) => {
    const date = new Date(item.lastUpdated || 0).getTime()
    return date > new Date(latestItem?.lastUpdated || 0).getTime() ? item : latestItem
  }, null)

  return (
    <article className="supplier-card">
      <Link className="supplier-card-image" to={`/suppliers/${supplier._id || supplier.slug}`}>
        <img src={supplier.image || supplier.coverImage} alt="" loading="lazy" />
        <span className={supplier.verified ? 'supplier-status verified' : 'supplier-status'}>
          {supplier.verified ? <BadgeCheck size={14} /> : null}
          {supplier.verified ? t.suppliers.verified : t.suppliers.pending}
        </span>
      </Link>
      <div className="supplier-card-body">
        <div className="supplier-card-head">
          <div>
            <span className="supplier-type">{supplier.supplierType}</span>
            <h3><Link to={`/suppliers/${supplier._id || supplier.slug}`}>{supplier.name}</Link></h3>
          </div>
          <button
            type="button"
            className={`supplier-save ${saved ? 'saved' : ''}`}
            onClick={() => onSave(supplier)}
            aria-label={saved ? t.suppliers.saved : t.suppliers.save}
          >
            <Bookmark size={17} fill={saved ? 'currentColor' : 'none'} />
          </button>
        </div>
        <p className="supplier-location"><MapPin size={14} /> {supplier.city}, {supplier.region}</p>
        <p>{language === 'am' ? supplier.descriptionAm || supplier.description : supplier.description}</p>
        <div className="supplier-material-list">
          <strong><PackageCheck size={14} /> {t.suppliers.materials}</strong>
          <span>{(subdivisions.length ? subdivisions : materials).slice(0, 3).map((item) => item.nameAm && language === 'am' ? item.nameAm : item.name).join(', ') || '—'}</span>
        </div>
        {latest && (
          <div className="supplier-card-meta">
            <span>{latest.availableQuantity} {latest.unit}</span>
            <small>{t.suppliers.lastUpdate}: {new Date(latest.lastUpdated).toLocaleDateString()}</small>
          </div>
        )}
        <div className="supplier-card-actions">
          <Link className="button button-outline-dark" to={`/suppliers/${supplier._id || supplier.slug}`}>
            {t.suppliers.viewProfile}
          </Link>
          <Link className="button button-navy" to={`/suppliers/${supplier._id || supplier.slug}?inquiry=1`}>
            {t.suppliers.inquiry}
          </Link>
        </div>
      </div>
    </article>
  )
}
