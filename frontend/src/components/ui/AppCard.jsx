function AppCard({
  actions,
  children,
  className = '',
  description,
  eyebrow,
  title,
}) {
  return (
    <section className={['surface-panel p-5 sm:p-6', className].filter(Boolean).join(' ')}>
      {eyebrow || title || description || actions ? (
        <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
          <div className="space-y-2">
            {eyebrow ? <span className="academic-chip">{eyebrow}</span> : null}
            {title ? (
              <h2 className="font-display text-xl font-bold text-ink sm:text-2xl">
                {title}
              </h2>
            ) : null}
            {description ? (
              <p className="max-w-2xl text-sm leading-6 text-muted">
                {description}
              </p>
            ) : null}
          </div>

          {actions ? <div className="shrink-0">{actions}</div> : null}
        </div>
      ) : null}

      <div className={eyebrow || title || description || actions ? 'mt-6' : ''}>
        {children}
      </div>
    </section>
  )
}

export default AppCard
