import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'

export default function SectionTitle({ eyebrow, title, text, link, linkLabel }) {
  return (
    <div className="section-title">
      <div>
        {eyebrow && <div className="eyebrow">{eyebrow}</div>}
        <h2>{title}</h2>
        {text && <p>{text}</p>}
      </div>
      {link && (
        <Link className="text-link" to={link}>
          {linkLabel}
          <ArrowRight size={16} />
        </Link>
      )}
    </div>
  )
}
