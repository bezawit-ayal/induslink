import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Factory, Globe2, Users, Zap } from 'lucide-react'
import { useLanguage } from '../context/language.jsx'
import { api } from '../services/api.js'
import PageIntro from '../components/page-intro.jsx'
import SectionTitle from '../components/section-title.jsx'

export default function Investment() {
  const { t } = useLanguage()
  const [info, setInfo] = useState({
    infrastructure: [],
    utilities: [],
    oneStopService: [],
    location: [],
    opportunities: [],
    contact: '',
  })

  useEffect(() => {
    api('/investment').then((value) => value && setInfo(value)).catch(() => {})
  }, [])

  const blocks = [
    [t.investment.infrastructure, info.infrastructure, <Factory key="i" size={20} />],
    [t.investment.utilities, info.utilities, <Zap key="u" size={20} />],
    [t.investment.oss, info.oneStopService, <Users key="o" size={20} />],
    [t.investment.location, info.location, <Globe2 key="l" size={20} />],
  ]

  return (
    <>
      <PageIntro
        eyebrow={t.investment.eyebrow}
        title={t.investment.title}
        description={t.investment.text}
      />
      <main className="container content-page investment-page">
        <div className="investment-lead">
          <div>
            <div className="eyebrow">{t.investment.regional}</div>
            <h2>{t.investment.leadTitle}<br /><span>{t.investment.leadAccent}</span></h2>
          </div>
          <p>
            {t.investment.leadText}
          </p>
        </div>

        <div className="investment-info-grid">
          {blocks.map(([title, list, icon]) => (
            <article className="info-card" key={title}>
              <span className="info-icon">{icon}</span>
              <div className="eyebrow">{title}</div>
              <h3>{title}</h3>
              <ul>{(list || []).map((line) => <li key={line}>{line}</li>)}</ul>
            </article>
          ))}
        </div>

        <section className="info-card opportunities-block">
          <div className="eyebrow">{t.investment.opportunities}</div>
          <h3>{t.investment.opportunities}</h3>
          <ul>{(info.opportunities || []).map((line) => <li key={line}>{line}</li>)}</ul>
        </section>

        <section className="investment-contact">
          <div>
            <div className="eyebrow">{t.investment.contact}</div>
            <h2>{t.investment.verifiedTitle}</h2>
            <p>{t.investment.verifiedText}</p>
            <span className="contact-placeholder">
              {info.contact || t.investment.pendingContact}
            </span>
          </div>
          <Link className="button button-gold" to="/contact">
            {t.investment.enquiry} <ArrowRight size={16} />
          </Link>
        </section>

        <SectionTitle
          eyebrow={t.sheds.eyebrow}
          title={t.sheds.title}
          text={t.sheds.text}
          link="/sheds"
          linkLabel={t.nav.sheds}
        />
      </main>
    </>
  )
}
