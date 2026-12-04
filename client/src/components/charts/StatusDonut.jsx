import React from 'react'
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts'
import { STATUS_COLORS } from '../../utils/constants'

const RADIAN = Math.PI / 180

const renderCustomLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent, name }) => {
  if (percent < 0.05) return null
  const radius = innerRadius + (outerRadius - innerRadius) * 0.5
  const x = cx + radius * Math.cos(-midAngle * RADIAN)
  const y = cy + radius * Math.sin(-midAngle * RADIAN)

  return (
    <text x={x} y={y} fill="white" textAnchor="middle" dominantBaseline="central" fontSize={11} fontWeight={600}>
      {`${(percent * 100).toFixed(0)}%`}
    </text>
  )
}

const CustomTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    const { name, value } = payload[0]
    const colors = STATUS_COLORS[name] || {}
    return (
      <div className="bg-white border border-slate-200 rounded-xl shadow-lg px-4 py-3">
        <div className="flex items-center gap-2 mb-1">
          <span className={`w-2.5 h-2.5 rounded-full ${colors.dot || 'bg-slate-400'}`} />
          <span className="text-xs font-semibold text-slate-700">{name}</span>
        </div>
        <p className="text-lg font-bold text-slate-900">{value}</p>
        <p className="text-xs text-slate-500">complaints</p>
      </div>
    )
  }
  return null
}

export default function StatusDonut({ data = [], innerLabel }) {
  const total = data.reduce((sum, d) => sum + (d.value || 0), 0)

  const colors = data.map((d) => STATUS_COLORS[d.name]?.hex || '#94a3b8')

  return (
    <div className="relative">
      <ResponsiveContainer width="100%" height={260}>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={70}
            outerRadius={110}
            paddingAngle={2}
            dataKey="value"
            labelLine={false}
            label={renderCustomLabel}
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={colors[index]} />
            ))}
          </Pie>
          <Tooltip content={<CustomTooltip />} />
        </PieChart>
      </ResponsiveContainer>

      {/* Center label */}
      <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
        <span className="text-3xl font-bold text-slate-900">{total.toLocaleString()}</span>
        <span className="text-xs font-medium text-slate-500">{innerLabel || 'Total'}</span>
      </div>

      {/* Legend */}
      <div className="grid grid-cols-2 gap-2 mt-2 px-2">
        {data.map((entry, idx) => {
          const colors2 = STATUS_COLORS[entry.name] || {}
          return (
            <div key={idx} className="flex items-center gap-2">
              <span className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${colors2.dot || 'bg-slate-400'}`} />
              <span className="text-xs text-slate-600 truncate">{entry.name}</span>
              <span className="text-xs font-semibold text-slate-800 ml-auto">{entry.value}</span>
            </div>
          )
        })}
      </div>
    </div>
  )
}
