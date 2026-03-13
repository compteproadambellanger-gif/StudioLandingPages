import React, { useId } from 'react'

/**
 * Reusable dark-themed Input component.
 *
 * @param {Object}  props
 * @param {string}  [props.label]       – visible label rendered above the input
 * @param {string}  [props.value]
 * @param {Function}[props.onChange]
 * @param {string}  [props.type='text']
 * @param {string}  [props.placeholder]
 * @param {string}  [props.className]   – extra classes merged onto the <input>
 */
export default function Input({
  label,
  value,
  onChange,
  type = 'text',
  placeholder,
  className = '',
  error,
  hint,
  ...rest
}) {
  const uid = useId()
  const inputId = rest.id ?? uid

  return (
    <div className="flex flex-col gap-1.5 w-full">
      {label && (
        <label
          htmlFor={inputId}
          className="text-xs font-medium text-gray-400 select-none"
        >
          {label}
        </label>
      )}

      <input
        id={inputId}
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className={[
          'w-full bg-[#0F0F0F] border rounded-lg px-3 py-2',
          'text-sm text-white placeholder-gray-600',
          'transition-colors duration-150 ease-in-out',
          'outline-none',
          error
            ? 'border-red-500 focus:border-red-400'
            : 'border-[#2A2A2A] focus:border-[#6366F1]',
          'disabled:opacity-50 disabled:cursor-not-allowed',
          className,
        ]
          .filter(Boolean)
          .join(' ')}
        {...rest}
      />

      {hint && !error && (
        <span className="text-xs text-gray-500">{hint}</span>
      )}
      {error && (
        <span className="text-xs text-red-400">{error}</span>
      )}
    </div>
  )
}
