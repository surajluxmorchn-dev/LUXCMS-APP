import './Button.css'

function Button({
  children,
  variant = 'primary', // 'primary' | 'outline'
  icon: Icon, // pass an icon component, e.g. LuLogIn
  loading = false,
  disabled = false,
  type = 'button',
  className = '',
  ...rest
}) {
  return (
    <button
      type={type}
      className={`btn btn--${variant} ${className}`.trim()}
      disabled={disabled || loading}
      {...rest}
    >
      {Icon && <Icon className="btn__icon" aria-hidden="true" />}
      <span>{loading ? 'Signing in…' : children}</span>
    </button>
  )
}

export default Button