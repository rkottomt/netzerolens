import { useMemo, useState } from 'react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts'
import { useData } from '../context/DataContext'

export default function SectorLeaderboard() {
  const { data } = useData()
  const [sortBy, setSortBy] = useState('avgCQS')

  const sectorData = useMemo(() => {
    const map = {}
    data.forEach(c => {
      if (!c.sector) return
      if (!map[c.sector]) map[c.sector] = { scores: [], highRisk: 0, verified: 0, total: 0 }
      map[c.sector].scores.push(c.cqs?.score || 0)
      if (c.risk?.level === 'High') map[c.sector].highRisk++
      if (c.thirdPartyVerified?.toLowerCase() === 'yes') map[c.sector].verified++
      map[c.sector].total++
    })

    return Object.entries(map).map(([sector, d]) => ({
      sector,
      avgCQS: Math.round((d.scores.reduce((a, b) => a + b, 0) / d.scores.length) * 10) / 10,
      pctHighRisk: Math.round((d.highRisk / d.total) * 100),
      pctVerified: Math.round((d.verified / d.total) * 100),
      total: d.total,
    }))
    .sort((a, b) => {
      if (sortBy === 'avgCQS') return b.avgCQS - a.avgCQS
      if (sortBy === 'pctHighRisk') return b.pctHighRisk - a.pctHighRisk
      return b.pctVerified - a.pctVerified
    })
  }, [data, sortBy])

  const getBarColor = (entry) => {
    if (entry.pctHighRisk > 50) return '#ef4444'
    if (entry.pctHighRisk > 30) return '#f59e0b'
    return '#10b981'
  }

  return (
    <div className="bg-[#0f1923] rounded-xl border border-[#1e293b] p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-gray-200">Sector Leaderboard</h3>
        <div className="flex gap-1">
          {[
            { key: 'avgCQS', label: 'Avg CQS' },
            { key: 'pctHighRisk', label: '% High Risk' },
            { key: 'pctVerified', label: '% Verified' },
          ].map(opt => (
            <button
              key={opt.key}
              onClick={() => setSortBy(opt.key)}
              className={`px-2 py-1 text-[10px] rounded border transition-colors ${
                sortBy === opt.key
                  ? 'bg-cyan-400/20 border-cyan-400/50 text-cyan-400'
                  : 'bg-[#080d14] border-[#1e293b] text-gray-500 hover:border-gray-600'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <div className="h-80">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={sectorData} layout="vertical" margin={{ top: 0, right: 20, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" horizontal={false} />
            <XAxis
              type="number"
              tick={{ fill: '#64748b', fontSize: 10 }}
              axisLine={{ stroke: '#1e293b' }}
              domain={sortBy === 'avgCQS' ? [0, 100] : [0, 'auto']}
            />
            <YAxis
              dataKey="sector"
              type="category"
              tick={{ fill: '#94a3b8', fontSize: 10 }}
              axisLine={{ stroke: '#1e293b' }}
              width={120}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: '#0f1923',
                border: '1px solid #1e293b',
                borderRadius: '8px',
                color: '#f1f5f9',
                fontSize: '12px',
              }}
              formatter={(value, name) => {
                if (name === 'avgCQS') return [value, 'Avg CQS']
                if (name === 'pctHighRisk') return [`${value}%`, 'High Risk']
                return [`${value}%`, 'Verified']
              }}
            />
            <Bar dataKey={sortBy} radius={[0, 4, 4, 0]} barSize={14}>
              {sectorData.map((entry, idx) => (
                <Cell key={idx} fill={getBarColor(entry)} fillOpacity={0.7} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
