import { useEffect, useState } from 'react'
import BusinessReviewQueue from '../components/business-review-queue.jsx'
import { Link, Navigate } from 'react-router-dom'
import {
  ArrowRight, ArrowUpRight, BadgeCheck, Building2, Check, Factory, Globe2, PackageCheck, Send, Users, X,
} from 'lucide-react'
import { useAuth } from '../context/auth.jsx'
import { useLanguage } from '../context/language.jsx'
import { api, sectors } from '../services/api.js'

export default function Dashboard() {
  const { user, logout, checking } = useAuth()
  const { t } = useLanguage()
  const [companies, setCompanies] = useState([])
  const [products, setProducts] = useState([])
  const [rfqs, setRfqs] = useState([])
  const [sheds, setSheds] = useState([])
  const [investment, setInvestment] = useState({
    infrastructure: [], utilities: [], oneStopService: [], location: [], opportunities: [], contact: '',
  })
  const [message, setMessage] = useState('')
  const [profile, setProfile] = useState(null)
  const [newProduct, setNewProduct] = useState({ name: '', sector: '', description: '', moq: '', category: '' })
  const [editingProduct, setEditingProduct] = useState('')
  const [supplierProfile, setSupplierProfile] = useState(null)
  const [supplierInquiries, setSupplierInquiries] = useState([])
  const [unsplashResults, setUnsplashResults] = useState([])
  const [inboxError, setInboxError] = useState('')
  const [inboxLoading, setInboxLoading] = useState(true)
  const [savingInquiry, setSavingInquiry] = useState('')

  const isAdmin = user?.role === 'admin'
  const isSupplier = user?.role === 'supplier'
  const manufacturerId = user?.manufacturer

  useEffect(() => {
    if (!user) return
    if (isAdmin) {
      setInboxLoading(true)
      setInboxError('')
      api('/supplier-inquiries')
        .then(setSupplierInquiries)
        .catch((error) => setInboxError(error.message))
        .finally(() => setInboxLoading(false))
    }
    if (isSupplier) {
      api('/suppliers/me/profile').then(setSupplierProfile).catch(() => setSupplierProfile(null))
      api('/supplier-inquiries').then(setSupplierInquiries).catch(() => setSupplierInquiries([]))
      return
    }
    api('/manufacturers').then((list) => {
      setCompanies(list)
      const selected = list.find((item) => item._id === manufacturerId) || list[0]
      setProfile(selected ? structuredClone(selected) : null)
    }).catch(() => {})
    api('/products').then(setProducts).catch(() => {})
    api('/sheds').then(setSheds).catch(() => {})
    api('/investment').then((value) => value && setInvestment(value)).catch(() => {})
    api('/rfqs/manufacturer').then(setRfqs).catch(() => setRfqs([]))
  }, [user, manufacturerId])

  async function setInquiryStatus(inquiry, status) {
    setInboxError('')
    setSavingInquiry(inquiry._id)
    try {
      const updated = await api(`/supplier-inquiries/${encodeURIComponent(inquiry._id)}/status`, {
        method: 'PATCH', body: { status },
      })
      setSupplierInquiries((current) => current.map((row) => row._id === updated._id ? updated : row))
    } catch (error) {
      setInboxError(error.message)
    } finally {
      setSavingInquiry('')
    }
  }

  if (checking) return <main className="container content-page"><p>{t.common.loading}</p></main>
  if (!user) return <Navigate to="/login" replace />

  const ownProducts = products.filter(
    (item) => (item.manufacturerId || item.manufacturer) === (isAdmin ? profile?._id : manufacturerId),
  )
  const mine = companies.find((company) => company._id === manufacturerId) || companies[0]

  async function saveProfile(event) {
    event.preventDefault()
    try {
      const updated = await api(`/manufacturers/${profile._id}`, { method: 'PUT', body: profile })
      setProfile(updated)
      setCompanies((rows) => rows.map((row) => (row._id === updated._id ? updated : row)))
      setMessage(t.dashboard.profileUpdated)
    } catch (error) {
      setMessage(error.message)
    }
  }

  async function saveProduct(event) {
    event.preventDefault()
    const manufacturer = isAdmin ? (profile?._id || mine?._id) : manufacturerId
    try {
      if (editingProduct) {
        const item = await api(`/products/${editingProduct}`, { method: 'PUT', body: newProduct })
        setProducts((current) => current.map((row) => (row._id === editingProduct ? { ...row, ...item } : row)))
        setMessage(t.dashboard.productUpdated)
      } else {
        const item = await api('/products', {
          method: 'POST',
          body: { ...newProduct, manufacturer, manufacturerId: manufacturer },
        })
        setProducts((current) => [item, ...current])
        setMessage(t.dashboard.productAdded)
      }
      setNewProduct({ name: '', sector: '', description: '', moq: '', category: '' })
      setEditingProduct('')
    } catch (error) {
      setMessage(error.message)
    }
  }

  async function deleteProduct(item) {
    try {
      await api(`/products/${item._id}`, { method: 'DELETE' })
      setProducts((current) => current.filter((row) => row._id !== item._id))
      setMessage(t.dashboard.productRemoved)
    } catch (error) {
      setMessage(error.message)
    }
  }

  async function verify(company) {
    try {
      const updated = await api(`/manufacturers/${company._id}/verification`, {
        method: 'PATCH',
        body: { verified: !company.verified },
      })
      setCompanies((rows) => rows.map((row) => (row._id === company._id ? updated : row)))
      setMessage(`${company.name} verification updated.`)
    } catch (error) {
      setMessage(error.message)
    }
  }

  async function updateShed(shed, status) {
    try {
      const updated = await api(`/sheds/${shed._id}`, { method: 'PUT', body: { status } })
      setSheds((rows) => rows.map((row) => (row._id === shed._id ? updated : row)))
      setMessage(`${shed.code} status updated.`)
    } catch (error) {
      setMessage(error.message)
    }
  }

  async function saveSupplierProfile(event) {
    event.preventDefault()
    try {
      const updated = await api('/suppliers/me/profile', { method: 'PUT', body: supplierProfile })
      setSupplierProfile(updated)
      setMessage('Supplier profile and material information updated.')
    } catch (error) {
      setMessage(error.message)
    }
  }

  function addMaterialCategory() {
    setSupplierProfile((current) => ({
      ...current,
      materialCategories: [
        ...(current.materialCategories || []),
        { name: '', nameAm: '', subdivisions: [] },
      ],
    }))
  }

  function updateMaterialCategory(index, patch) {
    setSupplierProfile((current) => ({
      ...current,
      materialCategories: current.materialCategories.map((item, itemIndex) =>
        itemIndex === index ? { ...item, ...patch } : item,
      ),
    }))
  }

  function removeMaterialCategory(index) {
    setSupplierProfile((current) => ({
      ...current,
      materialCategories: current.materialCategories.filter((_, itemIndex) => itemIndex !== index),
    }))
  }

  function addSubdivision(categoryIndex) {
    setSupplierProfile((current) => ({
      ...current,
      materialCategories: current.materialCategories.map((category, itemIndex) =>
        itemIndex === categoryIndex
          ? {
              ...category,
              subdivisions: [
                ...(category.subdivisions || []),
                {
                  name: '',
                  nameAm: '',
                  image: '',
                  description: '',
                  descriptionAm: '',
                  qualityGrades: [],
                  technicalSpecifications: {},
                  availableQuantity: '',
                  unit: '',
                  monthlyCapacity: '',
                  availabilityStatus: 'available',
                  seasonalAvailability: '',
                  lastUpdated: new Date().toISOString(),
                },
              ],
            }
          : category,
      ),
    }))
  }

  function updateSubdivision(categoryIndex, subdivisionIndex, patch) {
    setSupplierProfile((current) => ({
      ...current,
      materialCategories: current.materialCategories.map((category, itemIndex) =>
        itemIndex === categoryIndex
          ? {
              ...category,
              subdivisions: category.subdivisions.map((subdivision, subIndex) =>
                subIndex === subdivisionIndex
                  ? { ...subdivision, ...patch, lastUpdated: new Date().toISOString() }
                  : subdivision,
              ),
            }
          : category,
      ),
    }))
  }

  async function searchMaterialImages(categoryIndex, subdivisionIndex, name) {
    if (!name.trim()) return
    try {
      const payload = await api(`/unsplash/search?query=${encodeURIComponent(name)}`)
      setUnsplashResults(payload.results || [])
      setSelectedImageTarget({ categoryIndex, subdivisionIndex })
    } catch (error) {
      setMessage(error.message)
    }
  }

  const [selectedImageTarget, setSelectedImageTarget] = useState(null)

  function selectStockImage(photo) {
    if (!selectedImageTarget) return
    updateSubdivision(selectedImageTarget.categoryIndex, selectedImageTarget.subdivisionIndex, {
      image: photo.url,
      imageSource: 'stock',
      imageAttribution: photo.attribution,
    })
    setUnsplashResults([])
  }

  async function uploadMaterialImage(categoryIndex, subdivisionIndex, file) {
    if (!file) return
    const form = new FormData()
    form.append('image', file)
    try {
      const token = localStorage.getItem('bdsez-token')
      const response = await fetch('/api/suppliers/me/material-image', {
        method: 'POST',
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        body: form,
      })
      const payload = await response.json()
      if (!response.ok) throw new Error(payload.message || 'Image upload failed')
      updateSubdivision(categoryIndex, subdivisionIndex, {
        image: payload.url,
        imageSource: 'supplier',
        imageAttribution: null,
      })
      setUnsplashResults([])
    } catch (error) {
      setMessage(error.message)
    }
  }

  function removeSubdivision(categoryIndex, subdivisionIndex) {
    setSupplierProfile((current) => ({
      ...current,
      materialCategories: current.materialCategories.map((category, itemIndex) =>
        itemIndex === categoryIndex
          ? { ...category, subdivisions: category.subdivisions.filter((_, subIndex) => subIndex !== subdivisionIndex) }
          : category,
      ),
    }))
  }

  async function saveInvestment(event) {
    event.preventDefault()
    try {
      const updated = await api('/investment', { method: 'PUT', body: investment })
      setInvestment(updated)
      setMessage('Investment information updated.')
    } catch (error) {
      setMessage(error.message)
    }
  }

  return (
    <main className="container dashboard-page">
      <div className="dashboard-header">
        <div>
          <div className="eyebrow">
            {isAdmin ? t.dashboard.adminTitle : isSupplier ? 'Supplier workspace' : t.dashboard.manufacturerTitle}
          </div>
          <h1>{t.dashboard.welcome}, {user.name.split(' ')[0]}</h1>
          <p>{t.dashboard.manage}</p>
        </div>
        <button className="button button-light" type="button" onClick={logout}>
          {t.dashboard.signOut} <ArrowUpRight size={15} />
        </button>
      </div>

      {message && (
        <div className="form-alert success">
          <Check size={16} />{message}
          <button type="button" onClick={() => setMessage('')} aria-label={t.dashboard.dismiss}><X size={15} /></button>
        </div>
      )}

      {isAdmin && <BusinessReviewQueue />}
      <div className="dashboard-stats">
        {isSupplier ? (
          <>
            <div><span>Material categories</span><strong>{supplierProfile?.materialCategories?.length || 0}</strong><small>Managed categories</small></div>
            <div><span>Material subdivisions</span><strong>{(supplierProfile?.materialCategories || []).reduce((count, category) => count + (category.subdivisions || []).length, 0)}</strong><small>Detailed offerings</small></div>
            <div><span>Inquiries</span><strong>{supplierInquiries.length}</strong><small>Manufacturer enquiries</small></div>
          </>
        ) : (
          <>
            <div><span>{t.dashboard.products}</span><strong>{ownProducts.length}</strong><small>{t.dashboard.inCatalog}</small></div>
            <div><span>{t.dashboard.rfqs}</span><strong>{rfqs.length}</strong><small>{t.dashboard.buyerEnquiries}</small></div>
            <div><span>{t.dashboard.profileStatus}</span><strong className="stat-status">{mine?.verified ? t.dashboard.verifiedStatus : t.dashboard.reviewStatus}</strong><small>{mine?.name || t.dashboard.companyProfile}</small></div>
          </>
        )}
      </div>

      {isSupplier && supplierProfile && (
        <div className="supplier-dashboard-layout">
          <section className="dashboard-card wide-card">
            <div className="dashboard-card-head">
              <div>
                <div className="eyebrow">Supplier workspace</div>
                <h2>Business profile</h2>
              </div>
              <Building2 size={20} />
            </div>
            <form className="dashboard-form supplier-profile-form" onSubmit={saveSupplierProfile}>
              <div className="form-grid">
                <label>Public display name
                  <input value={supplierProfile.name || ''} onChange={(event) => setSupplierProfile({ ...supplierProfile, name: event.target.value })} />
                </label>
                <label>Supplier type
                  <input value={supplierProfile.supplierType || ''} onChange={(event) => setSupplierProfile({ ...supplierProfile, supplierType: event.target.value })} />
                </label>
                <label>Trader scope
                  <select value={supplierProfile.tradeScope || ''} onChange={(event) => setSupplierProfile({ ...supplierProfile, tradeScope: event.target.value })}>
                    <option value="">Unspecified</option>
                    <option value="local">Local trader</option>
                    <option value="international">International trader</option>
                  </select>
                </label>
                <label>Trader profile type
                  <select value={supplierProfile.traderProfileKind || ''} onChange={(event) => setSupplierProfile({ ...supplierProfile, traderProfileKind: event.target.value })}>
                    <option value="">Unspecified</option>
                    <option value="company">Trading company</option>
                    <option value="individual">Individual trader</option>
                  </select>
                </label>
                <label>Country
                  <input maxLength={100} value={supplierProfile.country || ''} onChange={(event) => setSupplierProfile({ ...supplierProfile, country: event.target.value })} />
                </label>
                <label>Markets served
                  <input maxLength={300} value={supplierProfile.tradeMarkets || ''} onChange={(event) => setSupplierProfile({ ...supplierProfile, tradeMarkets: event.target.value })} />
                </label>
                <label>Business description
                  <textarea rows={3} value={supplierProfile.description || ''} onChange={(event) => setSupplierProfile({ ...supplierProfile, description: event.target.value })} />
                </label>
                <label>Delivery coverage
                  <input value={(supplierProfile.deliveryCoverage || []).join(', ')} onChange={(event) => setSupplierProfile({ ...supplierProfile, deliveryCoverage: event.target.value.split(',').map((item) => item.trim()).filter(Boolean) })} />
                </label>
                <label>Business email
                  <input type="email" value={supplierProfile.contact?.email || ''} onChange={(event) => setSupplierProfile({ ...supplierProfile, contact: { ...supplierProfile.contact, email: event.target.value } })} />
                </label>
                <label>Business phone
                  <input value={supplierProfile.contact?.phone || ''} onChange={(event) => setSupplierProfile({ ...supplierProfile, contact: { ...supplierProfile.contact, phone: event.target.value } })} />
                </label>
              </div>
              <button className="button button-navy" type="submit">{t.common.save} <Check size={15} /></button>
            </form>
          </section>

          <section className="dashboard-card wide-card supplier-material-manager">
            <div className="dashboard-card-head">
              <div>
                <div className="eyebrow">Raw materials</div>
                <h2>Material categories and subdivisions</h2>
              </div>
              <PackageCheck size={20} />
            </div>
            <button className="button button-outline-dark" type="button" onClick={addMaterialCategory}>Add material category</button>
            <div className="supplier-category-list">
              {(supplierProfile.materialCategories || []).map((category, categoryIndex) => (
                <div className="supplier-category-editor" key={`${category.name}-${categoryIndex}`}>
                  <div className="supplier-category-head">
                    <label>Category name
                      <input value={category.name || ''} onChange={(event) => updateMaterialCategory(categoryIndex, { name: event.target.value })} />
                    </label>
                    <button className="product-action remove" type="button" onClick={() => removeMaterialCategory(categoryIndex)}>Remove category</button>
                  </div>
                  <button className="text-link" type="button" onClick={() => addSubdivision(categoryIndex)}>+ Add subdivision</button>
                  {(category.subdivisions || []).map((subdivision, subdivisionIndex) => (
                    <div className="supplier-subdivision-editor" key={`${subdivision.name}-${subdivisionIndex}`}>
                      <div className="supplier-subdivision-grid">
                        <label>Subdivision
                          <input value={subdivision.name || ''} onChange={(event) => updateSubdivision(categoryIndex, subdivisionIndex, { name: event.target.value })} />
                        </label>
                        <label>Image URL
                          <input value={subdivision.image || ''} onChange={(event) => updateSubdivision(categoryIndex, subdivisionIndex, { image: event.target.value })} />
                        </label>
                        <div className="supplier-image-actions">
                          <button className="button button-outline-dark" type="button" onClick={() => searchMaterialImages(categoryIndex, subdivisionIndex, subdivision.name)}>Search stock photo</button>
                          <label className="supplier-image-upload">
                            Upload actual photo
                            <input type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => uploadMaterialImage(categoryIndex, subdivisionIndex, event.target.files?.[0])} />
                          </label>
                        </div>
                        <label>Available quantity
                          <input value={subdivision.availableQuantity || ''} onChange={(event) => updateSubdivision(categoryIndex, subdivisionIndex, { availableQuantity: event.target.value })} />
                        </label>
                        <label>Unit
                          <input value={subdivision.unit || ''} onChange={(event) => updateSubdivision(categoryIndex, subdivisionIndex, { unit: event.target.value })} />
                        </label>
                        <label>Monthly capacity
                          <input value={subdivision.monthlyCapacity || ''} onChange={(event) => updateSubdivision(categoryIndex, subdivisionIndex, { monthlyCapacity: event.target.value })} />
                        </label>
                        <label>Availability
                          <select value={subdivision.availabilityStatus || 'available'} onChange={(event) => updateSubdivision(categoryIndex, subdivisionIndex, { availabilityStatus: event.target.value })}>
                            <option value="available">Available</option>
                            <option value="limited">Limited</option>
                            <option value="seasonal">Seasonal</option>
                            <option value="unavailable">Unavailable</option>
                          </select>
                        </label>
                        <label>Quality grades
                          <input value={(subdivision.qualityGrades || []).join(', ')} onChange={(event) => updateSubdivision(categoryIndex, subdivisionIndex, { qualityGrades: event.target.value.split(',').map((item) => item.trim()).filter(Boolean) })} />
                        </label>
                        <label>Seasonal availability
                          <input value={subdivision.seasonalAvailability || ''} onChange={(event) => updateSubdivision(categoryIndex, subdivisionIndex, { seasonalAvailability: event.target.value })} />
                        </label>
                        <label className="supplier-subdivision-wide">Description
                          <textarea rows={3} value={subdivision.description || ''} onChange={(event) => updateSubdivision(categoryIndex, subdivisionIndex, { description: event.target.value })} />
                        </label>
                        <label className="supplier-subdivision-wide">Technical specifications
                          <textarea
                            rows={3}
                            value={typeof subdivision.technicalSpecifications === 'object' ? Object.entries(subdivision.technicalSpecifications || {}).map(([key, value]) => `${key}: ${value}`).join('\n') : ''}
                            onChange={(event) => updateSubdivision(categoryIndex, subdivisionIndex, {
                              technicalSpecifications: Object.fromEntries(event.target.value.split('\n').map((line) => line.split(':').map((part) => part.trim())).filter((parts) => parts[0]).map((parts) => [parts[0], parts.slice(1).join(':')])),
                            })}
                          />
                        </label>
                      </div>
                      <button className="product-action remove" type="button" onClick={() => removeSubdivision(categoryIndex, subdivisionIndex)}>Remove subdivision</button>
                    </div>
                  ))}
                </div>
              ))}
            </div>
            {unsplashResults.length > 0 && (
              <div className="unsplash-results">
                <strong>Choose a relevant raw-material photograph</strong>
                <div>
                  {unsplashResults.map((photo) => (
                    <button type="button" key={photo.id} onClick={() => selectStockImage(photo)}>
                      <img src={photo.thumbUrl} alt={photo.alt} loading="lazy" />
                      <span>Photo by {photo.attribution.name} on Unsplash</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
            <button className="button button-navy" type="button" onClick={saveSupplierProfile}>Save material information <Check size={15} /></button>
          </section>

          <section className="dashboard-card wide-card">
            <div className="dashboard-card-head">
              <div>
                <div className="eyebrow">Business inquiries</div>
                <h2>Supplier inquiries</h2>
              </div>
              <Send size={20} />
            </div>
            {supplierInquiries.length ? (
              <div className="supplier-inquiry-list">
                {supplierInquiries.map((inquiry) => (
                  <div key={inquiry._id}>
                    <strong>{inquiry.buyerName}</strong>
                    <span>{inquiry.buyerCompany || inquiry.buyerEmail}</span>
                    <small>{inquiry.material} · {inquiry.quantity}</small>
                    <p>{inquiry.message}</p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="empty-inbox"><strong>No supplier inquiries yet</strong></div>
            )}
          </section>
        </div>
      )}

      {!isSupplier && <div className="dashboard-grid">
        <section className="dashboard-card">
          <div className="dashboard-card-head">
            <div>
              <div className="eyebrow">{isAdmin ? t.dashboard.tenants : t.dashboard.profile}</div>
              <h2>{isAdmin ? t.dashboard.verification : t.dashboard.profile}</h2>
            </div>
            <Users size={20} />
          </div>
          {isAdmin ? (
            <div className="admin-company-list">
              {companies.map((company) => (
                <div className="admin-company-row" key={company._id}>
                  <img src={company.image} alt="" />
                  <div>
                    <strong>{company.name}</strong>
                    <span>{t.sectors.names[company.sector] || company.sector} · {company.demo ? t.dashboard.sampleProfile : t.dashboard.tenantProfile}</span>
                  </div>
                  <button
                    className={`verify-button ${company.verified ? 'verified' : ''}`}
                    type="button"
                    onClick={() => verify(company)}
                  >
                    <BadgeCheck size={15} />
                    {company.verified ? t.dashboard.verifiedStatus : t.dashboard.verify}
                  </button>
                </div>
              ))}
            </div>
          ) : profile && (
            <form className="dashboard-form" onSubmit={saveProfile}>
              <label>{t.dashboard.companyName}
                <input value={profile.name || ''} onChange={(e) => setProfile({ ...profile, name: e.target.value })} />
              </label>
              <label>{t.dashboard.sector}
                <select value={profile.sector || ''} onChange={(e) => setProfile({ ...profile, sector: e.target.value })}>
                  {sectors.map((item) => <option key={item} value={item}>{t.sectors.names[item]}</option>)}
                </select>
              </label>
              <label>{t.dashboard.description}
                <textarea rows={3} value={profile.description || ''} onChange={(e) => setProfile({ ...profile, description: e.target.value })} />
              </label>
              <label>{t.dashboard.factoryShed}
                <input value={profile.shed || ''} onChange={(e) => setProfile({ ...profile, shed: e.target.value })} />
              </label>
              <label>{t.dashboard.productionCapacity}
                <input value={profile.capacity || ''} onChange={(e) => setProfile({ ...profile, capacity: e.target.value })} />
              </label>
              <label>{t.dashboard.capabilities}
                <input
                  value={(profile.capabilities || []).join(', ')}
                  onChange={(e) => setProfile({
                    ...profile,
                    capabilities: e.target.value.split(',').map((item) => item.trim()).filter(Boolean),
                  })}
                />
              </label>
              <label>{t.dashboard.certifications}
                <input
                  value={(profile.certifications || []).join(', ')}
                  onChange={(e) => setProfile({
                    ...profile,
                    certifications: e.target.value.split(',').map((item) => item.trim()).filter(Boolean),
                  })}
                />
              </label>
              <label>{t.dashboard.businessEmail}
                <input
                  type="email"
                  value={profile.contact?.email || ''}
                  onChange={(e) => setProfile({
                    ...profile,
                    contact: { ...profile.contact, email: e.target.value },
                  })}
                />
              </label>
              <label>{t.dashboard.businessPhone}
                <input
                  value={profile.contact?.phone || ''}
                  onChange={(e) => setProfile({
                    ...profile,
                    contact: { ...profile.contact, phone: e.target.value },
                  })}
                />
              </label>
              <button className="button button-navy" type="submit">{t.common.save} <Check size={15} /></button>
              <small className="field-note">{t.dashboard.verificationNote}</small>
              {profile.slug && (
                <Link className="text-link" to={`/factory/${profile.slug}`}>
                  {t.dashboard.factoryWebsiteExample} <ArrowRight size={14} />
                </Link>
              )}
            </form>
          )}
        </section>

        <section className="dashboard-card">
          <div className="dashboard-card-head">
            <div>
              <div className="eyebrow">{t.dashboard.catalog}</div>
              <h2>{editingProduct ? t.dashboard.editProduct : t.dashboard.addProduct}</h2>
            </div>
            <PackageCheck size={20} />
          </div>
          <form className="dashboard-form compact-form" onSubmit={saveProduct}>
            <label>{t.dashboard.productName}
              <input required value={newProduct.name} onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })} />
            </label>
            <label>{t.dashboard.sector}
              <select required value={newProduct.sector} onChange={(e) => setNewProduct({ ...newProduct, sector: e.target.value })}>
                <option value="">{t.dashboard.chooseSector}</option>
                {sectors.map((item) => <option key={item} value={item}>{t.sectors.names[item]}</option>)}
              </select>
            </label>
            <label>{t.dashboard.category}
              <input value={newProduct.category} onChange={(e) => setNewProduct({ ...newProduct, category: e.target.value })} />
            </label>
            <label>{t.dashboard.moq}
              <input value={newProduct.moq} onChange={(e) => setNewProduct({ ...newProduct, moq: e.target.value })} />
            </label>
            <label>{t.dashboard.description}
              <textarea rows={2} value={newProduct.description} onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })} />
            </label>
            <button className="button button-outline-dark" type="submit">
              {editingProduct ? t.dashboard.saveChanges : t.dashboard.addProduct} <ArrowRight size={15} />
            </button>
            {editingProduct && (
              <button
                className="cancel-edit"
                type="button"
                onClick={() => {
                  setEditingProduct('')
                  setNewProduct({ name: '', sector: '', description: '', moq: '', category: '' })
                }}
              >
                {t.common.cancel}
              </button>
            )}
          </form>
          <div className="dashboard-product-list">
            {ownProducts.map((item) => (
              <div key={item._id}>
                <PackageCheck size={15} />
                <span>{item.name}<small>{item.sector}</small></span>
                <button
                  className="product-action"
                  type="button"
                  onClick={() => {
                    setEditingProduct(item._id)
                    setNewProduct({
                      name: item.name || '',
                      sector: item.sector || '',
                      description: item.description || '',
                      moq: item.moq || '',
                      category: item.category || '',
                    })
                  }}
                >
                  {t.common.edit}
                </button>
                <button className="product-action remove" type="button" onClick={() => deleteProduct(item)}>
                  {t.common.remove}
                </button>
              </div>
            ))}
          </div>
        </section>

        <section className="dashboard-card wide-card">
          <div className="dashboard-card-head">
            <div>
              <div className="eyebrow">{t.dashboard.inbox}</div>
              <h2>RFQ inbox <span className="inbox-count">{rfqs.length}</span></h2>
            </div>
            <Send size={19} />
          </div>
          {rfqs.length ? (
            <div className="inbox-table">
              <div className="inbox-head">
                <span>{t.dashboard.buyer}</span>
                <span>{t.dashboard.productQuantity}</span>
                <span>{t.dashboard.destination}</span>
                <span>{t.dashboard.submitted}</span>
              </div>
              {rfqs.map((rfq) => (
                <div className="inbox-row" key={rfq._id}>
                  <span>
                    <strong>{rfq.buyerName}</strong>
                    <small>{rfq.buyerCompany || rfq.buyerEmail} · {rfq.buyerPhone || '—'}</small>
                  </span>
                  <span>
                    {rfq.productName || rfq.product || t.dashboard.generalEnquiry}
                    <small>{rfq.quantity}{rfq.sample ? ` · ${t.manufacturers.demo}` : ''}</small>
                  </span>
                  <span>{rfq.destination || rfq.country || t.dashboard.notSpecified}</span>
                  <span>{rfq.createdAt ? new Date(rfq.createdAt).toLocaleDateString() : t.dashboard.new}</span>
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-inbox">
              <Send size={22} />
              <strong>{t.dashboard.inboxClear}</strong>
              <span>{t.dashboard.inboxText}</span>
            </div>
          )}
        </section>

        {isAdmin && (
          <section className="dashboard-card wide-card">
            <div className="dashboard-card-head">
              <div>
                <div className="eyebrow">{t.dashboard.sheds}</div>
                <h2>{t.dashboard.shedManagement}</h2>
              </div>
              <Factory size={19} />
            </div>
            <div className="shed-management">
              {sheds.map((shed) => (
                <div key={shed._id}>
                  <div>
                    <strong>{shed.code}</strong>
                    <span>{shed.location}</span>
                  </div>
                  <select value={shed.status} onChange={(e) => updateShed(shed, e.target.value)}>
                    <option value="under-review">Under review</option>
                    <option value="available">Available</option>
                    <option value="occupied">Occupied</option>
                  </select>
                  <span className="demo-tag">{shed.demo ? t.dashboard.sampleRecord : t.dashboard.managedRecord}</span>
                </div>
              ))}
            </div>
          </section>
        )}

        {isAdmin && (
          <section className="dashboard-card">
            <h2>Supplier inquiries</h2>
            {inboxLoading && <p>Loading inquiries…</p>}
            {inboxError && <p role="alert">{inboxError}</p>}
            {!inboxLoading && !inboxError && !supplierInquiries.length && <p>No supplier inquiries yet.</p>}
            {supplierInquiries.map((inquiry) => (
              <article key={inquiry._id} className="dashboard-card">
                <h3>{inquiry.supplierName || 'Supplier inquiry'}</h3>
                <p>{[inquiry.material, inquiry.quantity].filter(Boolean).join(' · ')}</p>
                <p>{[inquiry.buyerName, inquiry.buyerCompany, inquiry.buyerEmail, inquiry.buyerPhone].filter(Boolean).join(' · ')}</p>
                {!!inquiry.message && <p>{inquiry.message}</p>}
                <label>
                  Status{' '}
                  <select value={inquiry.status || 'new'} disabled={!!savingInquiry}
                    onChange={(event) => setInquiryStatus(inquiry, event.target.value)}>
                    <option value="new">New</option>
                    <option value="responded">Responded</option>
                    <option value="closed">Closed</option>
                  </select>
                </label>
              </article>
            ))}
          </section>
        )}
        {isAdmin && (
          <section className="dashboard-card wide-card">
            <div className="dashboard-card-head">
              <div>
                <div className="eyebrow">{t.dashboard.investment}</div>
                <h2>{t.dashboard.investmentManagement}</h2>
              </div>
              <Globe2 size={19} />
            </div>
            <form className="dashboard-form investment-admin-form" onSubmit={saveInvestment}>
              <p className="investment-admin-guide">{t.dashboard.investmentGuide}</p>
              <div className="form-grid investment-admin-grid">
                <label>{t.investment.infrastructure}
                  <textarea rows={3} value={(investment.infrastructure || []).join('\n')} onChange={(e) => setInvestment({ ...investment, infrastructure: e.target.value.split('\n') })} />
                </label>
                <label>{t.sheds.utilities}
                  <textarea rows={3} value={(investment.utilities || []).join('\n')} onChange={(e) => setInvestment({ ...investment, utilities: e.target.value.split('\n') })} />
                </label>
                <label>{t.investment.oss}
                  <textarea rows={3} value={(investment.oneStopService || []).join('\n')} onChange={(e) => setInvestment({ ...investment, oneStopService: e.target.value.split('\n') })} />
                </label>
                <label>{t.sheds.location}
                  <textarea rows={3} value={(investment.location || []).join('\n')} onChange={(e) => setInvestment({ ...investment, location: e.target.value.split('\n') })} />
                </label>
                <label>{t.investment.opportunities}
                  <textarea rows={3} value={(investment.opportunities || []).join('\n')} onChange={(e) => setInvestment({ ...investment, opportunities: e.target.value.split('\n') })} />
                </label>
                <label>{t.investment.contact}
                  <input value={investment.contact || ''} onChange={(e) => setInvestment({ ...investment, contact: e.target.value })} />
                </label>
              </div>
              <button className="button button-navy" type="submit">{t.common.save} <Check size={15} /></button>
            </form>
          </section>
        )}
      </div>}
    </main>
  )
}
