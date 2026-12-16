import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Check, LockKeyhole, PackageCheck, Send } from 'lucide-react'
import { useLanguage } from '../context/language.jsx'
import { api } from '../services/api.js'
import PageIntro from '../components/page-intro.jsx'

const emptyForm = {
  manufacturer: '',
  product: '',
  buyerName: '',
  buyerCompany: '',
  buyerEmail: '',
  buyerPhone: '',
  country: '',
  quantity: '',
  specifications: '',
  destination: '',
  sample: false,
  requirements: '',
}

export default function Rfq() {
  const { t } = useLanguage()
  const [params] = useSearchParams()
  const [companies, setCompanies] = useState([])
  const [products, setProducts] = useState([])
  const [form, setForm] = useState({
    ...emptyForm,
    manufacturer: params.get('manufacturer') || '',
    product: params.get('product') || '',
  })
  const [status, setStatus] = useState({ loading: false, error: '', success: '' })

  useEffect(() => {
    api('/manufacturers').then(setCompanies).catch(() => setCompanies([]))
    api('/products').then(setProducts).catch(() => setProducts([]))
  }, [])

  useEffect(() => {
    setForm((current) => ({
      ...current,
      manufacturer: params.get('manufacturer') || current.manufacturer,
      product: params.get('product') || current.product,
    }))
  }, [params])

  const filteredProducts = products.filter(
    (item) => !form.manufacturer || (item.manufacturerId || item.manufacturer) === form.manufacturer,
  )

  function change(event) {
    const { name, type, checked, value } = event.target
    setForm((current) => ({ ...current, [name]: type === 'checkbox' ? checked : value }))
  }

  async function submit(event) {
    event.preventDefault()
    setStatus({ loading: true, error: '', success: '' })
    try {
      const selectedProduct = products.find((item) => item._id === form.product)
      const result = await api('/rfqs', {
        method: 'POST',
        body: {
          ...form,
          productName: selectedProduct?.name || '',
        },
      })
      setStatus({ loading: false, error: '', success: result.message || t.rfq.success })
      setForm((current) => ({
        ...emptyForm,
        manufacturer: current.manufacturer,
        product: current.product,
      }))
    } catch (error) {
      setStatus({ loading: false, error: error.message, success: '' })
    }
  }

  return (
    <>
      <PageIntro eyebrow={t.rfq.eyebrow} title={t.rfq.title} description={t.rfq.text} />
      <main className="container rfq-layout">
        <form className="rfq-form" onSubmit={submit}>
          {status.error && <div className="form-alert error">{status.error}</div>}
          {status.success && (
            <div className="form-alert success"><Check size={18} />{status.success}</div>
          )}

          <fieldset>
            <legend><span>01</span> {t.rfq.buyer}</legend>
            <div className="form-grid">
              <label>{t.rfq.fullName} <b>*</b>
                <input required name="buyerName" value={form.buyerName} onChange={change} maxLength={150} />
              </label>
              <label>{t.rfq.company}
                <input name="buyerCompany" value={form.buyerCompany} onChange={change} maxLength={200} />
              </label>
              <label>{t.rfq.email} <b>*</b>
                <input required type="email" name="buyerEmail" value={form.buyerEmail} onChange={change} />
              </label>
              <label>{t.rfq.phone}
                <input type="tel" name="buyerPhone" value={form.buyerPhone} onChange={change} />
              </label>
              <label>{t.rfq.country}
                <input name="country" value={form.country} onChange={change} />
              </label>
            </div>
          </fieldset>

          <fieldset>
            <legend><span>02</span> {t.rfq.requirements}</legend>
            <div className="form-grid">
              <label>{t.rfq.manufacturer} <b>*</b>
                <select
                  required
                  name="manufacturer"
                  value={form.manufacturer}
                  onChange={(event) => {
                    change(event)
                    setForm((current) => ({ ...current, manufacturer: event.target.value, product: '' }))
                  }}
                >
                  <option value="">{t.rfq.selectCompany}</option>
                  {companies.map((item) => (
                    <option key={item._id} value={item._id}>{item.name}</option>
                  ))}
                </select>
              </label>
              <label>{t.rfq.product}
                <select name="product" value={form.product} onChange={change}>
                  <option value="">{t.rfq.selectProduct}</option>
                  {filteredProducts.map((item) => (
                    <option key={item._id} value={item._id}>{item.name}</option>
                  ))}
                </select>
              </label>
              <label>{t.rfq.quantity} <b>*</b>
                <input required name="quantity" value={form.quantity} onChange={change} />
              </label>
              <label>{t.rfq.destination}
                <input name="destination" value={form.destination} onChange={change} />
              </label>
              <label className="full-field">{t.rfq.specs}
                <textarea rows={4} name="specifications" value={form.specifications} onChange={change} />
              </label>
              <label className="check-label">
                <input type="checkbox" name="sample" checked={form.sample} onChange={change} />
                <span>{t.rfq.sample}</span>
              </label>
              <label className="full-field">{t.rfq.additional}
                <textarea rows={3} name="requirements" value={form.requirements} onChange={change} />
              </label>
            </div>
          </fieldset>

          <button className="button button-navy submit-button" type="submit" disabled={status.loading}>
            {status.loading ? t.common.loading : t.rfq.submit}
            <Send size={16} />
          </button>
          <p className="form-privacy">
            <LockKeyhole size={13} /> {t.rfq.privacy}
          </p>
        </form>

        <aside className="rfq-aside">
          <div className="rfq-aside-top">
            <span className="aside-icon"><PackageCheck size={22} /></span>
            <div className="eyebrow">{t.rfq.how}</div>
            <h3>{t.rfq.direct}</h3>
            <p>{t.rfq.directText}</p>
          </div>
          {t.rfq.steps.map(([title, text], index) => (
            <div className="rfq-step" key={title}>
              <span>{index + 1}</span>
              <p><strong>{title}</strong><small>{text}</small></p>
            </div>
          ))}
          <div className="rfq-disclaimer">{t.rfq.disclaimer}</div>
        </aside>
      </main>
    </>
  )
}
