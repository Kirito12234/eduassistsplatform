const variantClasses = {
  primary:
    'bg-gradient-to-r from-brand-600 to-accent-500 text-white shadow-lg shadow-brand-600/20 hover:from-brand-700 hover:to-accent-600',
  secondary:
    'border border-line bg-panel text-ink shadow-sm hover:bg-soft',
  ghost: 'text-muted-strong hover:bg-soft',
  subtle:
    'border border-brand-100/80 bg-brand-50 text-brand-700 hover:bg-brand-100',
  pill: 'border border-transparent bg-transparent text-muted-strong hover:bg-soft',
}

const sizeClasses = {
  sm: 'h-9 px-3.5 text-xs',
  md: 'h-10 px-4 text-sm',
  lg: 'h-11 px-5 text-sm',
  icon: 'h-11 w-11',
}

function Button({
  as: Component = 'button',
  children,
  className = '',
  icon: Icon,
  isActive = false,
  size = 'md',
  type = 'button',
  variant = 'primary',
  ...props
}) {
  const activeClass =
    variant === 'pill' && isActive
      ? 'border border-line bg-soft text-ink shadow-sm'
      : ''

  return (
    <Component
      {...(Component === 'button' ? { type } : {})}
      className={[
        'inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition duration-200 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-100/70 disabled:pointer-events-none disabled:opacity-50',
        variantClasses[variant],
        sizeClasses[size],
        activeClass,
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      {...props}
    >
      {Icon ? <Icon className="h-4 w-4" /> : null}
      {children}
    </Component>
  )
}

export default Button
