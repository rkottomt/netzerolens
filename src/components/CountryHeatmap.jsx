import { useMemo, useState } from 'react'
import { useData } from '../context/DataContext'
import { getCountryFlag } from '../utils/formatters'

export default function CountryHeatmap() {
  const { data } = useData()
  const [hoveredCountry, setHoveredCountry] = useState(null)

  const countryData = useMemo(() => {
    const map = {}
    data.forEach(c => {
      if (!c.country) return
      if (!map[c.country]) map[c.country] = { scores: [], highRisk: 0, total: 0 }
      map[c.country].scores.push(c.cqs?.score || 0)
      if (c.risk?.level === 'High') map[c.country].highRisk++
      map[c.country].total++
    })

    return Object.entries(map)
      .map(([country, d]) => ({
        country,
        avgCQS: Math.round((d.scores.reduce((a, b) => a + b, 0) / d.scores.length) * 10) / 10,
        pctHighRisk: Math.round((d.highRisk / d.total) * 100),
        total: d.total,
      }))
      .sort((a, b) => b.total - a.total)
  }, [data])

  const maxCount = Math.max(...countryData.map(d => d.total), 1)

  const getColor = (avgCQS) => {
    if (avgCQS >= 60) return 'bg-emerald-500'
    if (avgCQS >= 40) return 'bg-cyan-500'
    if (avgCQS >= 20) return 'bg-amber-500'
    return 'bg-red-500'
  }

  const getOpacity = (total) => {
    const ratio = total / maxCount
    return Math.max(0.2, ratio)
  }

  return (
    <div className="bg-[#0f1923] rounded-xl border border-[#1e293b] p-5">
      <h3 className="text-sm font-semibold text-gray-200 mb-4">Country Overview</h3>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2 max-h-80 overflow-y-auto pr-1">
        {countryData.map(d => (
          <div
            key={d.country}
            className="relative bg-[#080d14] rounded-lg border border-[#1e293b] p-3 hover:border-cyan-400/30 transition-colors cursor-pointer"
            onMouseEnter={() => setHoveredCountry(d.country)}
            onMouseLeave={() => setHoveredCountry(null)}
          >
            <div className="flex items-center gap-1.5 mb-1.5">
              <span className="text-sm">{getCountryFlag(d.country)}</span>
              <span className="text-[10px] text-gray-400 truncate">{d.country}</span>
            </div>
            <div className="flex items-center gap-2">
              <div
                className={`w-2 h-8 rounded-full ${getColor(d.avgCQS)}`}
                style={{ opacity: getOpacity(d.total) }}
              />
              <div>
                <p className="text-xs font-semibold text-gray-200">{d.avgCQS}</p>
                <p className="text-[10px] text-gray-500">{d.total} co.</p>
              </div>
            </div>

            {hoveredCountry === d.country && (
              <div className="absolute z-20 bottom-full left-1/2 transform -translate-x-1/2 mb-2 bg-[#0f1923] border border-[#1e293b] rounded-lg p-3 shadow-xl whitespace-nowrap animate-fade-in">
                <p className="text-xs font-medium text-gray-200 mb-1">{getCountryFlag(d.country)} {d.country}</p>
                <div className="space-y-0.5 text-[10px] text-gray-400">
                  <p>Companies: <span className="text-gray-200">{d.total}</span></p>
                  <p>Avg CQS: <span className="text-cyan-400">{d.avgCQS}</span></p>
                  <p>High Risk: <span className="text-red-400">{d.pctHighRisk}%</span></p>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="flex items-center gap-4 mt-3 text-[10px] text-gray-500">
        <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-emerald-500" /> CQS ≥60</span>
        <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-cyan-500" /> CQS 40–59</span>
        <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-amber-500" /> CQS 20–39</span>
        <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-red-500" /> CQS &lt;20</span>
      </div>
    </div>
  )
}
