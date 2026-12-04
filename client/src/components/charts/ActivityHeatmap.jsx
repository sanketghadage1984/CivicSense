import React, { useMemo } from 'react'
import { format, subDays, eachDayOfInterval, parseISO, startOfWeek, endOfWeek } from 'date-fns'
import clsx from 'clsx'

function getIntensityClass(count) {
  if (count === 0) return 'bg-slate-100'
  if (count === 1) return 'bg-teal-200'
  if (count === 2) return 'bg-teal-300'
  if (count <= 4) return 'bg-teal-400'
  if (count <= 7) return 'bg-teal-500'
  return 'bg-teal-600'
}

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

export default function ActivityHeatmap({ data = [], weeks = 26 }) {
  // data: array of { date: 'YYYY-MM-DD', count: number }
  const countMap = useMemo(() => {
    const map = {}
    data.forEach((d) => {
      map[d.date] = d.count
    })
    return map
  }, [data])

  const today = new Date()
  const startDate = subDays(today, weeks * 7)

  const days = eachDayOfInterval({ start: startDate, end: today })

  // Group into weeks
  const weekGroups = []
  let currentWeek = []

  days.forEach((day) => {
    const dayOfWeek = day.getDay()
    if (dayOfWeek === 0 && currentWeek.length > 0) {
      weekGroups.push(currentWeek)
      currentWeek = []
    }
    currentWeek.push(day)
  })
  if (currentWeek.length > 0) weekGroups.push(currentWeek)

  // Build month labels
  const monthLabels = []
  weekGroups.forEach((week, wIdx) => {
    const firstDay = week[0]
    if (firstDay.getDate() <= 7 || wIdx === 0) {
      monthLabels.push({ wIdx, label: MONTHS[firstDay.getMonth()] })
    }
  })

  const maxCount = Math.max(...Object.values(countMap), 1)

  return (
    <div className="overflow-x-auto">
      <div className="inline-flex flex-col gap-1 min-w-max">
        {/* Month labels */}
        <div className="flex gap-1 ml-8">
          {weekGroups.map((_, wIdx) => {
            const label = monthLabels.find((m) => m.wIdx === wIdx)
            return (
              <div key={wIdx} className="w-3 text-xs text-slate-400" style={{ minWidth: '14px' }}>
                {label ? label.label : ''}
              </div>
            )
          })}
        </div>

        {/* Grid */}
        <div className="flex gap-1">
          {/* Day labels */}
          <div className="flex flex-col gap-1 mr-1">
            {DAYS.map((d, i) => (
              <div key={d} className="h-3 text-xs text-slate-400 flex items-center" style={{ minHeight: '14px' }}>
                {i % 2 === 1 ? d.slice(0, 1) : ''}
              </div>
            ))}
          </div>

          {/* Weeks */}
          {weekGroups.map((week, wIdx) => (
            <div key={wIdx} className="flex flex-col gap-1">
              {/* Fill empty days at start of first week */}
              {wIdx === 0 &&
                Array.from({ length: week[0].getDay() }).map((_, i) => (
                  <div key={`empty-${i}`} className="w-3 h-3 rounded-sm opacity-0" style={{ minWidth: '14px', minHeight: '14px' }} />
                ))}
              {week.map((day) => {
                const dateStr = format(day, 'yyyy-MM-dd')
                const count = countMap[dateStr] || 0
                return (
                  <div
                    key={dateStr}
                    title={`${format(day, 'MMM d, yyyy')}: ${count} complaint${count !== 1 ? 's' : ''}`}
                    className={clsx(
                      'w-3 h-3 rounded-sm cursor-pointer transition-all duration-150 hover:ring-1 hover:ring-teal-400',
                      getIntensityClass(count)
                    )}
                    style={{ minWidth: '14px', minHeight: '14px' }}
                  />
                )
              })}
            </div>
          ))}
        </div>

        {/* Legend */}
        <div className="flex items-center gap-1 ml-8 mt-1">
          <span className="text-xs text-slate-400 mr-1">Less</span>
          {[0, 1, 2, 4, 7].map((n) => (
            <div
              key={n}
              className={clsx('w-3 h-3 rounded-sm', getIntensityClass(n))}
              style={{ minWidth: '14px', minHeight: '14px' }}
            />
          ))}
          <span className="text-xs text-slate-400 ml-1">More</span>
        </div>
      </div>
    </div>
  )
}
