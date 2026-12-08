import { useState } from 'react'
import { LuEye, LuEyeOff } from 'react-icons/lu'
import './Input.css'

function Input({
  id,
  name,
  label,
  labelIcon: LabelIcon, // pass an icon component, e.g. LuMail
  type = 'text',
  value,
  onChange,
  placeholder,
  error,
  autoComplete,
  ...rest
}) {
  const [showPassword, setShowPassword] = useState(false)
  const isPassword = type === 'password'
  const inputType = isPassword && showPassword ? 'text' : type
  const errorId = `${id}-error`

  return (
    <div className="field">
      <label htmlFor={id} className="field__label">
        {LabelIcon && <LabelIcon className="field__label-icon" aria-hidden="true" />}
        <span>{label}</span>
      </label>

      <div className="field__control">
        <input
          id={id}
          name={name}
          type={inputType}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          autoComplete={autoComplete}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          className={`field__input${isPassword ? ' field__input--has-toggle' : ''}${
            error ? ' field__input--error' : ''
          }`}
          {...rest}
        />

        {isPassword && (
          <button
            type="button"
            className="field__toggle"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
          >
            {showPassword ? <LuEye aria-hidden="true" /> : <LuEyeOff aria-hidden="true" />}
          </button>
        )}
      </div>

      {error && (
        <p id={errorId} className="field__error" role="alert">
          {error}
        </p>
      )}
    </div>
  )
}

export default Input