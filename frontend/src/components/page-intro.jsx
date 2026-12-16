export default function PageIntro({ eyebrow, title, description, children }) {
  return (
    <section className="page-intro">
      <div className="container">
        {eyebrow && <div className="eyebrow">{eyebrow}</div>}
        <h1>{title}</h1>
        {description && <p>{description}</p>}
        {children}
      </div>
    </section>
  )
}
