import React, { forwardRef } from 'react'
import clsx from 'clsx'

const Input = forwardRef(function Input(
  {
    label,
    error,
    hint,
    icon: Icon,
    iconRight: IconRight,
    className = '',
    inputClassName = '',
    required = false,
    ...props
  },
  ref
) {
  return (
    <div className={clsx('w-full', className)}>
      {label && (
        <label className="block text-sm font-medium text-slate-700 mb-1.5">
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}
      <div className="relative">
        {Icon && (
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Icon size={16} className="text-slate-400" />
          </div>
        )}
        <input
          ref={ref}
          className={clsx(
            'w-full px-4 py-2.5 border rounded-lg text-slate-900 placeholder-slate-400',
            'focus:outline-none focus:ring-2 focus:border-transparent transition-colors duration-200',
            'disabled:bg-slate-50 disabled:text-slate-400 disabled:cursor-not-allowed',
            'bg-white',
            Icon && 'pl-10',
            IconRight && 'pr-10',
            error
              ? 'border-red-400 focus:ring-red-400'
              : 'border-slate-300 focus:ring-teal-500',
            inputClassName
          )}
          {...props}
        />
        {IconRight && (
          <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
            <IconRight size={16} className="text-slate-400" />
          </div>
        )}
      </div>
      {error && <p className="mt-1.5 text-xs text-red-600 font-medium">{error}</p>}
      {hint && !error && <p className="mt-1.5 text-xs text-slate-500">{hint}</p>}
    </div>
  )
})

export default Input

export function Textarea({ label, error, hint, className = '', textareaClassName = '', required = false, ...props }) {
  return (
    <div className={clsx('w-full', className)}>
      {label && (
        <label className="block text-sm font-medium text-slate-700 mb-1.5">
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}
      <textarea
        className={clsx(
          'w-full px-4 py-2.5 border rounded-lg text-slate-900 placeholder-slate-400',
          'focus:outline-none focus:ring-2 focus:border-transparent transition-colors duration-200',
          'disabled:bg-slate-50 disabled:text-slate-400 disabled:cursor-not-allowed resize-vertical',
          'bg-white',
          error
            ? 'border-red-400 focus:ring-red-400'
            : 'border-slate-300 focus:ring-teal-500',
          textareaClassName
        )}
        {...props}
      />
      {error && <p className="mt-1.5 text-xs text-red-600 font-medium">{error}</p>}
      {hint && !error && <p className="mt-1.5 text-xs text-slate-500">{hint}</p>}
    </div>
  )
}

export function Select({ label, error, hint, className = '', selectClassName = '', required = false, children, ...props }) {
  return (
    <div className={clsx('w-full', className)}>
      {label && (
        <label className="block text-sm font-medium text-slate-700 mb-1.5">
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}
      <select
        className={clsx(
          'w-full px-4 py-2.5 border rounded-lg text-slate-900',
          'focus:outline-none focus:ring-2 focus:border-transparent transition-colors duration-200',
          'disabled:bg-slate-50 disabled:cursor-not-allowed',
          'bg-white appearance-none',
          error
            ? 'border-red-400 focus:ring-red-400'
            : 'border-slate-300 focus:ring-teal-500',
          selectClassName
        )}
        {...props}
      >
        {children}
      </select>
      {error && <p className="mt-1.5 text-xs text-red-600 font-medium">{error}</p>}
      {hint && !error && <p className="mt-1.5 text-xs text-slate-500">{hint}</p>}
    </div>
  )
}
