import React, { useEffect, useRef, useState } from 'react'
import { TrendingUp, TrendingDown, Minus } from 'lucide-react'
import clsx from 'clsx'

function useCountUp(target, duration = 1200, start = false) {
  const [count, setCount] = useState(0)
  const frameRef = useRef(null)

  useEffect(() => {
    if (!start) return
    const startTime = Date.now()
    const startValue = 0

    const animate = () => {
      const elapsed = Date.now() - startTime
      const progress = Math.min(elapsed / duration, 1)
      // Ease-out cubic
      const eased = 1 - Math.pow(1 - progress, 3)
      setCount(Math.floor(startValue + (target - startValue) * eased))
      if (progress < 1) {
        frameRef.current = requestAnimationFrame(animate)
      } else {
        setCount(target)
      }
    }

    frameRef.current = requestAnimationFrame(animate)
    return () => {
      if (frameRef.current) cancelAnimationFrame(frameRef.current)
    }
  }, [target, duration, start])

  return count
}

export default function StatCard({
  title,
  value = 0,
  icon: Icon,
  trend,
  trendLabel,
  color = 'navy',
  prefix = '',
  suffix = '',
  description,
  className = '',
  animate = true,
}) {
  const [inView, setInView] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true)
          observer.disconnect()
        }
      },
      { threshold: 0.1 }
    )
    if (ref.current) observer.observe(ref.current)
    return () => observer.disconnect()
  }, [])

  const displayValue = useCountUp(typeof value === 'number' ? value : 0, 1200, animate ? inView : true)

  const colorMap = {
    navy: {
      icon: 'bg-navy-700 text-white',
      accent: 'border-l-navy-700',
    },
    teal: {
      icon: 'bg-teal-600 text-white',
      accent: 'border-l-teal-600',
    },
    emerald: {
      icon: 'bg-emerald-600 text-white',
      accent: 'border-l-emerald-600',
    },
    amber: {
      icon: 'bg-amber-500 text-white',
      accent: 'border-l-amber-500',
    },
    red: {
      icon: 'bg-red-500 text-white',
      accent: 'border-l-red-500',
    },
    purple: {
      icon: 'bg-purple-600 text-white',
      accent: 'border-l-purple-600',
    },
    blue: {
      icon: 'bg-blue-600 text-white',
      accent: 'border-l-blue-600',
    },
  }

  const colors = colorMap[color] || colorMap.navy
  const isPositive = trend > 0
  const isNeutral = trend === 0 || trend === undefined

  return (
    <div
      ref={ref}
      className={clsx(
        'bg-white rounded-xl p-5 shadow-sm border border-slate-200 border-l-4 relative overflow-hidden transition-all duration-200 hover:shadow-md',
        colors.accent,
        className
      )}
    >
      {/* Background decoration */}
      <div className="absolute top-0 right-0 w-24 h-24 opacity-5 transform translate-x-6 -translate-y-6">
        {Icon && <Icon size={96} className="text-slate-900" />}
      </div>

      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
            {title}
          </p>
          <p className="text-3xl font-bold text-slate-900 leading-none">
            {prefix}
            {animate ? displayValue.toLocaleString() : (typeof value === 'number' ? value.toLocaleString() : value)}
            {suffix}
          </p>
          {description && (
            <p className="text-xs text-slate-500 mt-1.5">{description}</p>
          )}
        </div>
        {Icon && (
          <div className={clsx('w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0', colors.icon)}>
            <Icon size={20} />
          </div>
        )}
      </div>

      {trend !== undefined && (
        <div className="mt-4 flex items-center gap-1.5">
          {isNeutral ? (
            <Minus size={14} className="text-slate-400" />
          ) : isPositive ? (
            <TrendingUp size={14} className="text-emerald-600" />
          ) : (
            <TrendingDown size={14} className="text-red-500" />
          )}
          <span
            className={clsx(
              'text-xs font-semibold',
              isNeutral ? 'text-slate-500' : isPositive ? 'text-emerald-600' : 'text-red-500'
            )}
          >
            {isNeutral ? 'No change' : `${isPositive ? '+' : ''}${trend}%`}
          </span>
          {trendLabel && (
            <span className="text-xs text-slate-400">{trendLabel}</span>
          )}
        </div>
      )}
    </div>
  )
}
