import { Search } from 'lucide-react'

export default function EmptyState({ title, text }) {
  return (
    <div className="empty-state">
      <span><Search size={22} /></span>
      <h3>{title}</h3>
      <p>{text}</p>
    </div>
  )
}
