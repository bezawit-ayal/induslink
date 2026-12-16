import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Search, SlidersHorizontal, X } from 'lucide-react'
import { useLanguage } from '../context/language.jsx'
import { api, sectors } from '../services/api.js'
import PageIntro from '../components/page-intro.jsx'
import ManufacturerCard from '../components/manufacturer-card.jsx'
import EmptyState from '../components/empty-state.jsx'

export default function Manufacturers() {
  const { t } = useLanguage()
  const [params, setParams] = useSearchParams()
  const [search, setSearch] = useState('')
  const [sector, setSector] = useState(params.get('sector') || '')
  const [companies, setCompanies] = useState([])

  useEffect(() => {
    const next = params.get('sector') || ''
    setSector(next)
  }, [params])

  useEffect(() => {
    const query = new URLSearchParams()
    if (search) query.set('search', search)
    if (sector) query.set('sector', sector)
    api(`/manufacturers?${query}`).then(setCompanies).catch(() => setCompanies([]))
  }, [search, sector])

  function changeSector(value) {
    setSector(value)
    const next = new URLSearchParams(params)
    if (value) next.set('sector', value)
    else next.delete('sector')
    setParams(next)
  }

  return (
    <>
      <PageIntro
        eyebrow={t.manufacturers.eyebrow}
        title={t.manufacturers.title}
        description={t.manufacturers.text}
      />
      <main className="container content-page">
        <div className="filter-toolbar">
          <label className="search-field">
            <Search size={18} />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder={t.manufacturers.search}
              aria-label={t.manufacturers.search}
            />
            {search && (
              <button type="button" onClick={() => setSearch('')} aria-label={t.manufacturers.clearSearch}>
                <X size={15} />
              </button>
            )}
          </label>
          <label className="select-field">
            <SlidersHorizontal size={16} />
            <select value={sector} onChange={(event) => changeSector(event.target.value)}>
              <option value="">{t.manufacturers.allSectors}</option>
              {sectors.map((item) => <option key={item} value={item}>{t.sectors.names[item]}</option>)}
            </select>
          </label>
        </div>
        <div className="directory-count">
          {companies.length} {companies.length === 1 ? t.manufacturers.companyCountOne : t.manufacturers.companyCount}
          <span>·</span>
          {sector ? t.sectors.names[sector] || sector : t.manufacturers.allSectors}
        </div>
        {companies.length ? (
          <div className="company-grid">
            {companies.map((company) => (
              <ManufacturerCard key={company._id} company={company} />
            ))}
          </div>
        ) : (
          <EmptyState title={t.common.notFound} text={t.manufacturers.text} />
        )}
      </main>
    </>
  )
}
