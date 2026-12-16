import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { useLanguage } from '../context/language.jsx'
import PageIntro from '../components/page-intro.jsx'
import { sectors } from '../services/api.js'

export default function About() {
  const { t } = useLanguage()

  return (
    <>
      <PageIntro eyebrow={t.about.eyebrow} title={t.about.title} description={t.about.text} />
      <main className="container content-page">
        <div className="content-two-col">
          <div>
            <div className="eyebrow">{t.about.overview}</div>
            <h2>{t.about.environmentTitle}</h2>
            <p className="lead">{t.about.environmentLead}</p>
            <p>{t.about.environmentText}</p>
            <p>{t.about.environmentNote}</p>
          </div>
          <div className="about-photo">
            <img
              src="https://images.unsplash.com/photo-1567789884554-0b844b597180?auto=format&fit=crop&w=1100&q=85"
              alt="Industrial manufacturing facility"
            />
            <span>{t.about.imageNote}</span>
          </div>
        </div>

        <div className="values-grid">
          {t.about.values.map(([n, title, text]) => (
            <div className="value-card" key={n}>
              <span>{n}</span>
              <h3>{title}</h3>
              <p>{text}</p>
            </div>
          ))}
        </div>

        <section className="about-sectors">
          <div className="eyebrow">{t.sectors.eyebrow}</div>
          <h2>{t.sectors.title}</h2>
          <div className="chip-row">
            {sectors.map((sector) => (
              <Link key={sector} to={`/manufacturers?sector=${encodeURIComponent(sector)}`}>
                {t.sectors.names[sector]}
              </Link>
            ))}
          </div>
        </section>

        <section className="amharic-band">
          <span className="eyebrow">{t.about.bandEyebrow}</span>
          <h2>{t.about.bandTitle}</h2>
          <p>{t.about.bandText}</p>
          <Link className="button button-gold" to="/investment">
            {t.investment.cta} <ArrowRight size={16} />
          </Link>
        </section>
      </main>
    </>
  )
}
