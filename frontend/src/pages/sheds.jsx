import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { useLanguage } from '../context/language.jsx'
import { api } from '../services/api.js'
import PageIntro from '../components/page-intro.jsx'

export default function Sheds() {
  const { t } = useLanguage()
  const [items, setItems] = useState([])

  useEffect(() => {
    api('/sheds').then(setItems).catch(() => setItems([]))
  }, [])

  return (
    <>
      <PageIntro eyebrow={t.sheds.eyebrow} title={t.sheds.title} description={t.sheds.text} />
      <main className="container content-page">
        <div className="shed-grid">
          {items.map((item) => (
            <article className="shed-card" key={item._id}>
              <div className="shed-photo">
                <img src={item.image} alt="" />
                <span className={`shed-status ${item.status}`}>
                  {t.sheds.status[item.status] || t.sheds.statusPending}
                </span>
                {item.demo && <span className="demo-ribbon">{t.manufacturers.demo}</span>}
              </div>
              <div className="shed-body">
                <div className="eyebrow">{t.sheds.industrialSpace}</div>
                <h3>{item.code}</h3>
                <p>{item.description}</p>
                <dl>
                  <div><dt>{t.sheds.location}</dt><dd>{item.location}</dd></div>
                  <div><dt>{t.sheds.space}</dt><dd>{item.space}</dd></div>
                  <div><dt>{t.sheds.utilities}</dt><dd>{(item.utilities || []).join(', ')}</dd></div>
                  <div><dt>{t.sheds.contact}</dt><dd>{item.contact}</dd></div>
                </dl>
                <Link to="/contact" className="text-link">
                  {t.sheds.enquire} <ArrowRight size={15} />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </main>
    </>
  )
}
