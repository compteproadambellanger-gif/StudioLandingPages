import React from 'react'
import { Loader2 } from 'lucide-react'

const VARIANT_CLASSES = {
  primary:
    'bg-[#6366F1] hover:bg-indigo-500 text-white border border-transparent focus-visible:ring-[#6366F1]/50',
  secondary:
    'bg-[#2A2A2A] hover:bg-[#333333] text-white border border-[#3A3A3A] focus-visible:ring-[#2A2A2A]/50',
  ghost:
    'bg-transparent hover:bg-[#2A2A2A] text-gray-300 hover:text-white border border-transparent focus-visible:ring-white/20',
  danger:
    'bg-red-600 hover:bg-red-500 text-white border border-transparent focus-visible:ring-red-500/50',
}

const SIZE_CLASSES = {
  sm: 'px-3 py-1.5 text-xs gap-1.5 rounded-md',
  md: 'px-4 py-2 text-sm gap-2 rounded-lg',
  lg: 'px-5 py-2.5 text-base gap-2.5 rounded-lg',
}

/**
 * Reusable Button component.
 *
 * @param {Object}  props
 * @param {React.ReactNode} props.children
 * @param {'primary'|'secondary'|'ghost'|'danger'} [props.variant='primary']
 * @param {'sm'|'md'|'lg'} [props.size='md']
 * @param {boolean} [props.disabled]
 * @param {boolean} [props.loading]
 * @param {Function} [props.onClick]
 */
export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  disabled = false,
  loading = false,
  onClick,
  className = '',
  ...rest
}) {
  const isDisabled = disabled || loading

  return (
    <button
      onClick={onClick}
      disabled={isDisabled}
      className={[
        'inline-flex items-center justify-center font-medium',
        'transition-all duration-150 ease-in-out',
        'focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0F0F0F]',
        'select-none',
        VARIANT_CLASSES[variant] ?? VARIANT_CLASSES.primary,
        SIZE_CLASSES[size] ?? SIZE_CLASSES.md,
        isDisabled ? 'opacity-50 cursor-not-allowed pointer-events-none' : 'cursor-pointer',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      {...rest}
    >
      {loading && (
        <Loader2
          size={size === 'sm' ? 12 : size === 'lg' ? 18 : 14}
          className="animate-spin flex-shrink-0"
        />
      )}
      {children}
    </button>
  )
}
