import { useEffect, useState } from 'react'
import { useParams, useSearchParams, Link } from 'react-router-dom'
import { ArrowLeft, BadgeCheck, Bookmark, Building2, MapPin, Send } from 'lucide-react'
import { useLanguage } from '../context/language.jsx'
import { api } from '../services/api.js'
import EmptyState from '../components/empty-state.jsx'

export default function SupplierProfile() {
  const { id } = useParams()
  const [params] = useSearchParams()
  const { language, t } = useLanguage()
  const [supplier, setSupplier] = useState(null)
  const [status, setStatus] = useState('')
  const [form, setForm] = useState({
    buyerName: '', buyerCompany: '', buyerEmail: '', buyerPhone: '', material: '', quantity: '', message: '',
  })
  const [saved, setSaved] = useState(() => JSON.parse(localStorage.getItem('bdsez-saved-suppliers') || '[]').includes(id))

  useEffect(() => {
    api(`/suppliers/${id}`).then(setSupplier).catch(() => setSupplier(null))
  }, [id])

  useEffect(() => {
    if (params.get('inquiry') === '1') document.querySelector('.supplier-inquiry')?.scrollIntoView({ behavior: 'smooth' })
  }, [params, supplier])

  function toggleSaved() {
    const savedIds = JSON.parse(localStorage.getItem('bdsez-saved-suppliers') || '[]')
    const next = saved ? savedIds.filter((item) => item !== id) : [...new Set([...savedIds, id])]
    localStorage.setItem('bdsez-saved-suppliers', JSON.stringify(next))
    setSaved(!saved)
  }

  async function submitInquiry(event) {
    event.preventDefault()
    setStatus('')
    try {
      const result = await api('/supplier-inquiries', {
        method: 'POST',
        body: { ...form, supplier: supplier._id || supplier.slug },
      })
      setStatus(result.message || t.suppliers.success)
      setForm({ buyerName: '', buyerCompany: '', buyerEmail: '', buyerPhone: '', material: '', quantity: '', message: '' })
    } catch (error) {
      setStatus(error.message)
    }
  }

  if (!supplier) {
    return <main className="container content-page"><EmptyState title={t.common.notFound} text={t.suppliers.text} /></main>
  }

  return (
    <>
      <section className="supplier-profile-hero">
        <img src={supplier.coverImage || supplier.image} alt="" />
        <div className="supplier-profile-overlay" />
        <div className="container supplier-profile-content">
          <Link className="back-link" to="/suppliers"><ArrowLeft size={15} /> {t.nav.suppliers}</Link>
          <div className="supplier-profile-heading">
            <div className="supplier-logo">{supplier.logo ? <img src={supplier.logo} alt="" /> : <Building2 size={28} />}</div>
            <div>
              <div className="eyebrow">{supplier.supplierType}</div>
              <h1>{supplier.name} {supplier.verified && <BadgeCheck size={23} />}</h1>
              <p><MapPin size={14} /> {supplier.city}, {supplier.region}</p>
            </div>
          </div>
        </div>
      </section>
      <main className="container supplier-profile-layout">
        <div className="supplier-profile-main">
          <section>
            <div className="eyebrow">{t.suppliers.profile}</div>
            <h2>{t.suppliers.about}</h2>
            <p className="lead">{language === 'am' ? supplier.descriptionAm || supplier.description : supplier.description}</p>
            <dl className="supplier-facts">
              <div><dt>{t.suppliers.profile}</dt><dd>{supplier.supplierType}</dd></div>
              <div><dt>{t.suppliers.location}</dt><dd>{supplier.address || `${supplier.city}, ${supplier.region}`}</dd></div>
              {supplier.yearsInOperation && <div><dt>{t.suppliers.years}</dt><dd>{supplier.yearsInOperation}</dd></div>}
            </dl>
          </section>

          <section className="supplier-availability">
            <div className="eyebrow">{t.suppliers.materialCategory}</div>
            <h2>{t.suppliers.availability}</h2>
            <div className="supplier-material-grid">
              {(supplier.materialCategories?.length
                ? supplier.materialCategories.flatMap((category) =>
                    (category.subdivisions || []).map((subdivision) => ({ ...subdivision, category: category.name })),
                  )
                : (supplier.materials || []).map((material) => ({ ...material, category: material.category }))
              ).map((material, index) => (
                <article className="supplier-material-card" key={`${material.name}-${index}`}>
                  {material.image && <img className="supplier-material-image" src={material.image} alt={material.name} loading="lazy" />}
                  {material.image && (
                    <div className="supplier-material-image-meta">
                      <span>{material.imageSource === 'supplier' ? 'Supplier photograph' : 'Illustrative stock photograph'}</span>
                      {material.imageSource !== 'supplier' && material.imageAttribution?.name && (
                        material.imageAttribution.url
                          ? <a href={material.imageAttribution.url} target="_blank" rel="noreferrer">Photo attribution</a>
                          : <span>{material.imageAttribution.name}</span>
                      )}
                    </div>
                  )}
                  <div className="supplier-material-head">
                    <span>{language === 'am' ? material.category : material.category}</span>
                    <strong>{language === 'am' ? material.nameAm || material.name : material.name}</strong>
                  </div>
                  {material.description && <p className="supplier-material-description">{language === 'am' ? material.descriptionAm || material.description : material.description}</p>}
                  {material.qualityGrades?.length > 0 && (
                    <div className="supplier-quality-grades">
                      {(material.qualityGrades || []).map((grade) => <span key={grade}>{grade}</span>)}
                    </div>
                  )}
                  {material.technicalSpecifications && typeof material.technicalSpecifications === 'object' && (
                    <dl className="supplier-specifications">
                      {Object.entries(material.technicalSpecifications).map(([key, value]) => (
                        <div key={key}><dt>{key}</dt><dd>{value}</dd></div>
                      ))}
                    </dl>
                  )}
                  <dl>
                    <div><dt>{t.suppliers.specification}</dt><dd>{material.qualitySpecification || '—'}</dd></div>
                    <div><dt>{t.suppliers.quantity}</dt><dd>{material.availableQuantity} {material.unit}</dd></div>
                    <div><dt>{t.suppliers.monthlyCapacity}</dt><dd>{material.monthlyCapacity}</dd></div>
                    <div><dt>Availability status</dt><dd>{material.availabilityStatus || 'available'}</dd></div>
                    <div><dt>{t.suppliers.seasonal}</dt><dd>{material.seasonalAvailability}</dd></div>
                    <div><dt>{t.suppliers.lastUpdate}</dt><dd>{material.lastUpdated ? new Date(material.lastUpdated).toLocaleDateString() : '—'}</dd></div>
                  </dl>
                  <button
                    className="button button-navy supplier-material-inquiry"
                    type="button"
                    onClick={() => {
                      const name = language === 'am' ? material.nameAm || material.name : material.name
                      setForm((current) => ({ ...current, material: name }))
                      document.querySelector('.supplier-inquiry')?.scrollIntoView({ behavior: 'smooth' })
                    }}
                  >
                    Inquiry for this material
                  </button>
                </article>
              ))}
            </div>
          </section>

        </div>
        <aside className="supplier-profile-aside">
          <div className="supplier-profile-actions">
            <button className="button button-navy" type="button" onClick={() => document.querySelector('.supplier-inquiry')?.scrollIntoView({ behavior: 'smooth' })}>
              {t.suppliers.inquiry}
            </button>
            <button className={`button button-outline-dark ${saved ? 'saved' : ''}`} type="button" onClick={toggleSaved}>
              <Bookmark size={15} fill={saved ? 'currentColor' : 'none'} /> {saved ? t.suppliers.saved : t.suppliers.save}
            </button>
          </div>
          <div className="supplier-aside-info">
            <h3>{t.suppliers.coverage}</h3>
            {(supplier.deliveryCoverage || []).map((item) => <span key={item}>{item}</span>)}
          </div>
          <div className="supplier-aside-info">
            <h3>{t.suppliers.certifications}</h3>
            {(supplier.certifications || []).map((item) => <span key={item}>{item}</span>)}
          </div>
        </aside>

        <form className="supplier-inquiry" onSubmit={submitInquiry}>
          <div className="supplier-inquiry-heading">
            <div>
              <div className="eyebrow">{t.suppliers.profile}</div>
              <h2>{t.suppliers.inquiryTitle}</h2>
            </div>
            <Send size={20} />
          </div>
          {status && <div className="form-alert success">{status}</div>}
          <div className="supplier-inquiry-grid">
            <label>{t.suppliers.buyerName}<input required value={form.buyerName} onChange={(event) => setForm({ ...form, buyerName: event.target.value })} /></label>
            <label>{t.suppliers.company}<input value={form.buyerCompany} onChange={(event) => setForm({ ...form, buyerCompany: event.target.value })} /></label>
            <label>{t.suppliers.email}<input required type="email" value={form.buyerEmail} onChange={(event) => setForm({ ...form, buyerEmail: event.target.value })} /></label>
            <label>{t.suppliers.phone}<input value={form.buyerPhone} onChange={(event) => setForm({ ...form, buyerPhone: event.target.value })} /></label>
            <label>{t.suppliers.material}<select value={form.material} onChange={(event) => setForm({ ...form, material: event.target.value })}><option value="">—</option>{((supplier.materialCategories?.length
              ? supplier.materialCategories.flatMap((category) => (category.subdivisions || []).map((item) => ({ ...item, category: category.name })))
              : supplier.materials || [])).map((item) => <option key={item.name}>{language === 'am' ? item.nameAm || item.name : item.name}</option>)}</select></label>
            <label>{t.suppliers.requiredQuantity}<input required value={form.quantity} onChange={(event) => setForm({ ...form, quantity: event.target.value })} /></label>
            <label className="supplier-inquiry-message">{t.suppliers.message}<textarea rows={4} value={form.message} onChange={(event) => setForm({ ...form, message: event.target.value })} /></label>
          </div>
          <button className="button button-navy" type="submit">{t.suppliers.submit} <Send size={15} /></button>
        </form>
      </main>
    </>
  )
}
