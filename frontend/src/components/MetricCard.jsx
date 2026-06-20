function MetricCard({ icon: Icon, label, value, change }) {
  return (
    <article className="rounded-2xl border border-line bg-panel p-5 shadow-sm">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">
            {label}
          </p>
          <p className="mt-3 font-display text-2xl font-bold text-ink">{value}</p>
        </div>

        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-700">
          <Icon className="h-6 w-6" />
        </span>
      </div>

      <p className="mt-4 text-sm leading-6 text-muted">{change}</p>
    </article>
  )
}

export default MetricCard
