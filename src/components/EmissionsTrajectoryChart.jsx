import { useMemo } from 'react'
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, ReferenceLine, Area, ComposedChart
} from 'recharts'
import { computeTrajectoryVerdict, computeYoYChange } from '../utils/greenwashingDetector'

export default function EmissionsTrajectoryChart({ company }) {
  const emissions = company.emissionsSeries || []
  const years = company.emissionsYears || []
  const verdict = computeTrajectoryVerdict(company)
  const yoy = computeYoYChange(emissions)

  const chartData = useMemo(() => {
    if (emissions.length === 0) return []

    const targetYear = company.targetYear
    const baseVal = emissions[0]
    const lastVal = emissions[emissions.length - 1]

    return years.map((year, i) => {
      const requiredPath = targetYear
        ? baseVal * (1 - ((year - years[0]) / (targetYear - years[0])))
        : null

      return {
        year,
        actual: emissions[i],
        required: requiredPath != null && requiredPath > 0 ? Math.round(requiredPath * 100) / 100 : null,
      }
    })
  }, [emissions, years, company.targetYear])

  if (emissions.length < 1) {
    return (
      <div className="flex items-center justify-center h-48 bg-[#080d14] rounded-lg border border-[#1e293b]">
        <p className="text-gray-600 text-sm">Insufficient emissions data</p>
      </div>
    )
  }

  const verdictColors = {
    green: 'text-emerald-400',
    amber: 'text-amber-400',
    orange: 'text-orange-400',
    red: 'text-red-400',
    gray: 'text-gray-500',
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Emissions Trajectory</h4>
        <div className="flex items-center gap-3">
          {yoy !== null && (
            <span className={`text-xs font-medium ${yoy > 0 ? 'text-red-400' : 'text-emerald-400'}`}>
              YoY: {yoy > 0 ? '+' : ''}{yoy.toFixed(1)}%
            </span>
          )}
          <span className={`text-xs font-semibold ${verdictColors[verdict.color]}`}>
            {verdict.verdict}
          </span>
        </div>
      </div>

      <div className="h-52 bg-[#080d14] rounded-lg border border-[#1e293b] p-3">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={chartData} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
            <XAxis dataKey="year" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={{ stroke: '#1e293b' }} />
            <YAxis tick={{ fill: '#64748b', fontSize: 11 }} axisLine={{ stroke: '#1e293b' }} />
            <Tooltip
              contentStyle={{
                backgroundColor: '#0f1923',
                border: '1px solid #1e293b',
                borderRadius: '8px',
                color: '#f1f5f9',
                fontSize: '12px',
              }}
              formatter={(value, name) => [
                `${value?.toFixed(2)} MtCO2e`,
                name === 'actual' ? 'Actual' : 'Required Path'
              ]}
            />
            {chartData.some(d => d.required != null) && (
              <Line
                type="monotone"
                dataKey="required"
                stroke="#22d3ee"
                strokeDasharray="5 5"
                strokeWidth={1.5}
                dot={false}
                name="required"
              />
            )}
            <Line
              type="monotone"
              dataKey="actual"
              stroke={yoy != null && yoy > 0 ? '#ef4444' : '#10b981'}
              strokeWidth={2.5}
              dot={{ fill: '#0f1923', stroke: yoy != null && yoy > 0 ? '#ef4444' : '#10b981', strokeWidth: 2, r: 4 }}
              name="actual"
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      <div className="flex items-center gap-4 mt-2 text-[10px] text-gray-500">
        <span className="flex items-center gap-1">
          <span className="w-3 h-0.5 bg-emerald-400 inline-block rounded" /> Actual emissions
        </span>
        {company.targetYear && (
          <span className="flex items-center gap-1">
            <span className="w-3 h-0.5 bg-cyan-400 inline-block rounded border-dashed" style={{ borderTop: '1px dashed #22d3ee' }} /> Required path
          </span>
        )}
      </div>
    </div>
  )
}
