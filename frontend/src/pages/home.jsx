import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Building2, Globe2 } from 'lucide-react'
import { useLanguage } from '../context/language.jsx'
import { api, sectors, sectorMeta } from '../services/api.js'
import ManufacturerCard from '../components/manufacturer-card.jsx'
import ProductCard from '../components/product-card.jsx'
import SectionTitle from '../components/section-title.jsx'

export default function Home() {
  const { t } = useLanguage()
  const [companies, setCompanies] = useState([])
  const [products, setProducts] = useState([])

  useEffect(() => {
    api('/manufacturers').then(setCompanies).catch(() => setCompanies([]))
    api('/products').then(setProducts).catch(() => setProducts([]))
  }, [])

  const makerMap = useMemo(
    () => new Map(companies.map((item) => [item._id, item])),
    [companies],
  )

  return (
    <>
      <section className="hero">
        <div className="hero-image" />
        <div className="container hero-inner">
          <div className="hero-copy">
            <div className="hero-kicker"><span />{t.hero.region}</div>
            <p className="hero-brand">{t.hero.title}</p>
            <h1>{t.hero.headline}</h1>
            <p>{t.hero.description}</p>
            <div className="hero-actions">
              <Link className="button button-gold" to="/manufacturers">
                {t.hero.explore} <ArrowRight size={16} />
              </Link>
              <Link className="button button-outline" to="/rfq">
                {t.hero.request}
              </Link>
            </div>
          </div>
        </div>
      </section>

      <main>
        <section className="intro-section section-pad">
          <div className="container intro-grid">
            <div>
              <div className="eyebrow">{t.intro.eyebrow}</div>
              <h2>{t.intro.title}</h2>
              <p className="lead">{t.intro.text}</p>
              <ul className="intro-list">
                {t.intro.points.map((point) => <li key={point}>{point}</li>)}
              </ul>
              <Link className="text-link" to="/about">
                {t.common.learnMore} <ArrowRight size={16} />
              </Link>
            </div>
            <div className="intro-aside">
              <div className="intro-aside-icon"><Globe2 size={20} /></div>
              <h3>{t.intro.parkTitle}</h3>
              <p>{t.intro.parkText}</p>
              <div className="intro-tags">
                <span>{t.intro.buyers}</span>
                <span>{t.intro.suppliers}</span>
                <span>{t.intro.investors}</span>
                <span>{t.intro.manufacturers}</span>
              </div>
            </div>
          </div>
        </section>

        <section className="sector-section section-pad">
          <div className="container">
            <SectionTitle
              eyebrow={t.sectors.eyebrow}
              title={t.sectors.title}
              text={t.sectors.text}
              link="/manufacturers"
              linkLabel={t.nav.manufacturers}
            />
            <div className="sector-grid">
              {sectors.map((name, index) => (
                <Link
                  key={name}
                  className="sector-card"
                  to={`/manufacturers?sector=${encodeURIComponent(name)}`}
                >
                  <img src={sectorMeta[name].image} alt="" loading="lazy" />
                  <span className="sector-shade" />
                  <span className="sector-content">
                    <span className="sector-number">0{index + 1} / 04</span>
                    <strong>{t.sectors.names[name]}</strong>
                    <small>{t.sectors.items[name]}</small>
                    <span className="sector-link">
                      {t.nav.manufacturers} <ArrowRight size={15} />
                    </span>
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        <section className="companies-section section-pad">
          <div className="container">
            <SectionTitle
              eyebrow={t.manufacturers.eyebrow}
              title={t.manufacturers.title}
              text={t.manufacturers.text}
              link="/manufacturers"
              linkLabel={t.nav.manufacturers}
            />
            <div className="company-grid" style={{ marginTop: 24 }}>
              {companies.slice(0, 4).map((company) => (
                <ManufacturerCard key={company._id} company={company} />
              ))}
            </div>
          </div>
        </section>

        <section className="products-section section-pad">
          <div className="container">
            <SectionTitle
              eyebrow={t.products.eyebrow}
              title={t.products.title}
              text={t.products.text}
              link="/products"
              linkLabel={t.nav.products}
            />
            <div className="product-grid">
              {products.slice(0, 4).map((product) => (
                <ProductCard
                  key={product._id}
                  product={product}
                  company={makerMap.get(product.manufacturerId || product.manufacturer)}
                />
              ))}
            </div>
          </div>
        </section>

        <section className="investment-cta">
          <div className="container investment-inner">
            <div className="investment-image" />
            <div className="investment-copy">
              <div className="eyebrow">{t.investment.eyebrow}</div>
              <h2>{t.investment.title}</h2>
              <p>{t.investment.text}</p>
              <Link to="/investment" className="button button-gold">
                {t.investment.cta} <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        </section>

        <section className="two-tier section-pad">
          <div className="container tier-grid">
            <div>
              <div className="eyebrow">{t.investment.tierEyebrow}</div>
              <h2>{t.investment.tierTitle}<br /><span>{t.investment.tierAccent}</span></h2>
              <p>{t.investment.tierText}</p>
              <Link className="text-link" to="/factory/lake-tana-textile-studio">
                {t.nav.factorySite} <ArrowRight size={16} />
              </Link>
            </div>
            <div className="tier-cards">
              <div className="tier-card">
                <span className="tier-index">01</span>
                <div>
                  <h3>{t.investment.tier1Title}</h3>
                  <p>{t.investment.tier1Text}</p>
                </div>
                <Globe2 size={21} />
              </div>
              <div className="tier-card">
                <span className="tier-index">02</span>
                <div>
                  <h3>{t.investment.tier2Title}</h3>
                  <p>{t.investment.tier2Text}</p>
                </div>
                <Building2 size={21} />
              </div>
            </div>
          </div>
        </section>
      </main>
    </>
  )
}
