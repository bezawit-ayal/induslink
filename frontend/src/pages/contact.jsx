import { useState } from 'react'
import { Check, Factory, Globe2, Send } from 'lucide-react'
import { useLanguage } from '../context/language.jsx'
import PageIntro from '../components/page-intro.jsx'

export default function Contact() {
  const { t } = useLanguage()
  const [sent, setSent] = useState(false)

  return (
    <>
      <PageIntro eyebrow={t.contact.eyebrow} title={t.contact.title} description={t.contact.text} />
      <main className="container contact-layout">
        <div className="contact-info">
          <div className="eyebrow">{t.contact.locationEyebrow}</div>
          <h2>{t.contact.helpTitle}</h2>
          <p>{t.contact.helpText}</p>
          <div className="contact-item">
            <span><Globe2 size={18} /></span>
            <div>
              <strong>{t.contact.location}</strong>
              <small>{t.contact.locationText}</small>
            </div>
          </div>
          <div className="contact-item">
            <span><Factory size={18} /></span>
            <div>
              <strong>{t.contact.enquiryTypes}</strong>
              <small>{t.contact.enquiryTypesText}</small>
            </div>
          </div>
        </div>
        <form
          className="contact-form"
          onSubmit={(event) => {
            event.preventDefault()
            setSent(true)
            event.target.reset()
          }}
        >
          <h3>{t.contact.send}</h3>
          {sent && (
            <div className="form-alert success">
              <Check size={17} />               {t.contact.success}
            </div>
          )}
          <label>{t.contact.name}<input required placeholder={t.contact.namePlaceholder} /></label>
          <label>{t.rfq.email}<input type="email" required placeholder={t.contact.emailPlaceholder} /></label>
          <label>
            {t.contact.enquiryType}
            <select>
              {t.contact.enquiries.map((item) => <option key={item}>{item}</option>)}
            </select>
          </label>
          <label>{t.contact.message}<textarea rows={5} required placeholder={t.contact.messagePlaceholder} /></label>
          <button className="button button-navy" type="submit">
            {t.contact.send} <Send size={15} />
          </button>
        </form>
      </main>
    </>
  )
}
