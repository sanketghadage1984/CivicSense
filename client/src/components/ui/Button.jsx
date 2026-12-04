import React from 'react'
import clsx from 'clsx'

const variants = {
  primary: 'bg-navy-700 hover:bg-navy-800 text-white focus:ring-navy-600',
  secondary: 'bg-teal-600 hover:bg-teal-700 text-white focus:ring-teal-500',
  outline: 'border-2 border-navy-700 text-navy-700 hover:bg-navy-700 hover:text-white focus:ring-navy-600 bg-transparent',
  'outline-teal': 'border-2 border-teal-600 text-teal-600 hover:bg-teal-600 hover:text-white focus:ring-teal-500 bg-transparent',
  ghost: 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 focus:ring-slate-400 bg-transparent',
  danger: 'bg-red-600 hover:bg-red-700 text-white focus:ring-red-500',
  success: 'bg-emerald-600 hover:bg-emerald-700 text-white focus:ring-emerald-500',
  light: 'bg-white hover:bg-slate-50 text-navy-700 border border-slate-200 focus:ring-slate-300 shadow-sm',
}

const sizes = {
  xs: 'px-2.5 py-1.5 text-xs rounded-md',
  sm: 'px-3 py-2 text-sm rounded-lg',
  md: 'px-4 py-2.5 text-sm rounded-lg',
  lg: 'px-5 py-3 text-base rounded-lg',
  xl: 'px-6 py-3.5 text-base rounded-xl',
}

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  loading = false,
  icon: Icon = null,
  iconRight = false,
  fullWidth = false,
  disabled = false,
  type = 'button',
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={clsx(
        'inline-flex items-center justify-center gap-2 font-semibold transition-all duration-200',
        'focus:outline-none focus:ring-2 focus:ring-offset-2',
        'disabled:opacity-50 disabled:cursor-not-allowed',
        variants[variant],
        sizes[size],
        fullWidth && 'w-full',
        className
      )}
      {...props}
    >
      {loading ? (
        <>
          <svg
            className="animate-spin h-4 w-4"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
          >
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
            />
          </svg>
          <span>Loading...</span>
        </>
      ) : (
        <>
          {Icon && !iconRight && <Icon size={size === 'xs' ? 12 : size === 'sm' ? 14 : 16} />}
          {children}
          {Icon && iconRight && <Icon size={size === 'xs' ? 12 : size === 'sm' ? 14 : 16} />}
        </>
      )}
    </button>
  )
}
