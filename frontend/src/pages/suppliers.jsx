import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Search, X } from 'lucide-react'
import { useLanguage } from '../context/language.jsx'
import { api } from '../services/api.js'
import PageIntro from '../components/page-intro.jsx'
import EmptyState from '../components/empty-state.jsx'
import SupplierCard from '../components/supplier-card.jsx'

export default function Suppliers() {
  const { t } = useLanguage()
  const [suppliers, setSuppliers] = useState([])
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('')
  const [type, setType] = useState('')
  const [verified, setVerified] = useState('')
  const [subdivision, setSubdivision] = useState('')
  const [sort, setSort] = useState('relevance')
  const [saved, setSaved] = useState(() => JSON.parse(localStorage.getItem('bdsez-saved-suppliers') || '[]'))

  useEffect(() => {
    const params = new URLSearchParams()
    if (search) params.set('search', search)
    if (category) params.set('category', category)
    if (type) params.set('type', type)
    if (verified) params.set('verified', verified)
    if (subdivision) params.set('subdivision', subdivision)
    if (sort) params.set('sort', sort)
    api(`/suppliers?${params}`).then(setSuppliers).catch(() => setSuppliers([]))
  }, [search, category, type, verified, subdivision, sort])

  const categories = useMemo(() => [...new Set(suppliers.flatMap((item) => (item.materialCategories || []).map((category) => category.name).concat((item.materials || []).map((material) => material.category))).filter(Boolean))], [suppliers])
  const types = useMemo(() => [...new Set(suppliers.map((item) => item.supplierType).filter(Boolean))], [suppliers])
  const subdivisions = useMemo(() => [...new Set(suppliers.flatMap((item) => (item.materialCategories || []).flatMap((category) => (category.subdivisions || []).map((part) => part.name)).filter(Boolean)))], [suppliers])

  function toggleSaved(supplier) {
    const id = supplier._id || supplier.slug
    const next = saved.includes(id) ? saved.filter((item) => item !== id) : [...saved, id]
    setSaved(next)
    localStorage.setItem('bdsez-saved-suppliers', JSON.stringify(next))
  }

  function clearFilters() {
    setSearch('')
    setCategory('')
    setType('')
    setVerified('')
    setSubdivision('')
    setSort('relevance')
  }

  return (
    <>
      <PageIntro eyebrow={t.suppliers.eyebrow} title={t.suppliers.title} description={t.suppliers.text} />
      <main className="container content-page supplier-hub">
        <div className="supplier-search">
          <label className="supplier-search-field">
            <Search size={18} />
            <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder={t.suppliers.search} />
          </label>
          <button className="button button-navy" type="button" onClick={() => setSearch((value) => value.trim())}>
            {t.suppliers.find}
          </button>
          <Link className="button button-outline-dark supplier-post-requirement" to="/rfq">
            {t.suppliers.requirement}
          </Link>
        </div>

        <div className="supplier-filter-grid">
          <label><span>{t.suppliers.materialCategory}</span><select value={category} onChange={(event) => setCategory(event.target.value)}><option value="">{t.suppliers.allCategories}</option>{categories.map((item) => <option key={item}>{item}</option>)}</select></label>
          <label><span>Raw material subdivision</span><select value={subdivision} onChange={(event) => setSubdivision(event.target.value)}><option value="">All subdivisions</option>{subdivisions.map((item) => <option key={item}>{item}</option>)}</select></label>
          <label><span>{t.suppliers.profile}</span><select value={type} onChange={(event) => setType(event.target.value)}><option value="">{t.suppliers.allTypes}</option>{types.map((item) => <option key={item}>{item}</option>)}</select></label>
          <label><span>{t.suppliers.verified}</span><select value={verified} onChange={(event) => setVerified(event.target.value)}><option value="">{t.suppliers.allStatuses}</option><option value="true">{t.suppliers.verified}</option><option value="false">{t.suppliers.pending}</option></select></label>
          <label><span>{t.suppliers.sort}</span><select value={sort} onChange={(event) => setSort(event.target.value)}><option value="relevance">{t.suppliers.relevance}</option><option value="capacity">{t.suppliers.capacity}</option><option value="recent">{t.suppliers.recent}</option><option value="location">{t.suppliers.location}</option></select></label>
        </div>
        <div className="supplier-results-bar">
          <span>{suppliers.length} suppliers</span>
          <button type="button" className="text-link" onClick={clearFilters}><X size={14} /> {t.suppliers.clear}</button>
        </div>
        {suppliers.length ? (
          <div className="supplier-grid">
            {suppliers.map((supplier) => (
              <SupplierCard key={supplier._id || supplier.slug} supplier={supplier} saved={saved.includes(supplier._id || supplier.slug)} onSave={toggleSaved} />
            ))}
          </div>
        ) : (
          <EmptyState title={t.common.notFound} text={t.suppliers.text} />
        )}
      </main>
    </>
  )
}
