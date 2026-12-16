import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Factory, Search, SlidersHorizontal } from 'lucide-react'
import { useLanguage } from '../context/language.jsx'
import { api, sectors } from '../services/api.js'
import PageIntro from '../components/page-intro.jsx'
import ProductCard from '../components/product-card.jsx'
import EmptyState from '../components/empty-state.jsx'

export default function Products() {
  const { t } = useLanguage()
  const [params] = useSearchParams()
  const [search, setSearch] = useState('')
  const [sector, setSector] = useState(params.get('sector') || '')
  const [manufacturer, setManufacturer] = useState(params.get('manufacturer') || '')
  const [items, setItems] = useState([])
  const [companies, setCompanies] = useState([])

  useEffect(() => {
    api('/manufacturers').then(setCompanies).catch(() => setCompanies([]))
  }, [])

  useEffect(() => {
    const query = new URLSearchParams()
    if (search) query.set('search', search)
    if (sector) query.set('sector', sector)
    if (manufacturer) query.set('manufacturer', manufacturer)
    api(`/products?${query}`).then(setItems).catch(() => setItems([]))
  }, [search, sector, manufacturer])

  const makerMap = useMemo(
    () => new Map(companies.map((company) => [company._id, company])),
    [companies],
  )

  return (
    <>
      <PageIntro
        eyebrow={t.products.eyebrow}
        title={t.products.title}
        description={t.products.text}
      />
      <main className="container content-page">
        <div className="filter-toolbar">
          <label className="search-field">
            <Search size={18} />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder={t.products.search}
              aria-label={t.products.search}
            />
          </label>
          <label className="select-field">
            <SlidersHorizontal size={16} />
            <select value={sector} onChange={(event) => setSector(event.target.value)}>
              <option value="">{t.manufacturers.allSectors}</option>
              {sectors.map((item) => <option key={item} value={item}>{t.sectors.names[item]}</option>)}
            </select>
          </label>
          <label className="select-field maker-select">
            <Factory size={16} />
            <select value={manufacturer} onChange={(event) => setManufacturer(event.target.value)}>
              <option value="">{t.products.allManufacturers}</option>
              {companies.map((item) => (
                <option value={item._id} key={item._id}>{item.name}</option>
              ))}
            </select>
          </label>
        </div>
        <div className="directory-count">
          {items.length} {t.products.countSuffix} <span>·</span> {t.products.enquiryOnly}
        </div>
        {items.length ? (
          <div className="product-grid">
            {items.map((item) => (
              <ProductCard
                key={item._id}
                product={item}
                company={makerMap.get(item.manufacturerId || item.manufacturer)}
              />
            ))}
          </div>
        ) : (
          <EmptyState title={t.common.notFound} text={t.products.text} />
        )}
      </main>
    </>
  )
}
