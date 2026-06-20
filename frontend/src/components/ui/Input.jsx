function Input({
  className = '',
  helperText,
  inputRef,
  label,
  leadingIcon: Icon,
  ...props
}) {
  return (
    <label className={['block', className].filter(Boolean).join(' ')}>
      {label ? (
        <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">
          {label}
        </span>
      ) : null}

      <span
        className={[
          'flex items-center gap-3 rounded-xl border border-line bg-panel px-4 py-3 shadow-sm transition focus-within:border-brand-500 focus-within:ring-4 focus-within:ring-brand-100/70',
          label ? 'mt-2' : '',
        ]
          .filter(Boolean)
          .join(' ')}
      >
        {Icon ? <Icon className="h-4 w-4 text-muted" /> : null}
        <input
          ref={inputRef}
          className="w-full bg-transparent text-sm text-ink outline-none placeholder:text-muted"
          {...props}
        />
      </span>

      {helperText ? (
        <span className="mt-2 block text-xs leading-5 text-muted">
          {helperText}
        </span>
      ) : null}
    </label>
  )
}

export default Input
