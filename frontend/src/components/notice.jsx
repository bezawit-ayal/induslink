import { CircleHelp } from 'lucide-react'

export default function Notice({ children, className = '' }) {
  return (
    <div className={`notice ${className}`}>
      <CircleHelp size={15} />
      <span>{children}</span>
    </div>
  )
}
