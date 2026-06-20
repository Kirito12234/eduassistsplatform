function SectionHeading({ eyebrow, title, description }) {
  return (
    <div className="space-y-3">
      {eyebrow ? <span className="academic-chip">{eyebrow}</span> : null}
      <div className="space-y-2">
        <h2 className="font-display text-xl font-bold text-ink sm:text-2xl">
          {title}
        </h2>
        {description ? (
          <p className="max-w-2xl text-sm leading-7 text-muted">
            {description}
          </p>
        ) : null}
      </div>
    </div>
  )
}

export default SectionHeading
