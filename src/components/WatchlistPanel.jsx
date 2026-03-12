import { useMemo, useState } from 'react'
import { Star, Trash2, Download, Eye } from 'lucide-react'
import { useData } from '../context/DataContext'
import { useWatchlist } from '../hooks/useWatchlist'
import CQSBadge from './CQSBadge'
import GreenwashingFlag from './GreenwashingFlag'
import CompanyDrawer from './CompanyDrawer'
import { getCountryFlag } from '../utils/formatters'
import { exportToCSV } from '../utils/csvExporter'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts'
import { getTierColorClass } from '../utils/cqsCalculator'

export default function WatchlistPanel() {
  const { data } = useData()
  const { watchlist, toggle, clear } = useWatchlist()
  const [selectedCompany, setSelectedCompany] = useState(null)

  const watchedCompanies = useMemo(() => {
    return data.filter(c => watchlist.includes(c.id))
  }, [data, watchlist])

  const chartData = useMemo(() => {
    return watchedCompanies.map(c => ({
      name: c.entity.length > 18 ? c.entity.slice(0, 16) + '…' : c.entity,
      score: c.cqs?.score || 0,
      tier: c.cqs?.tier?.color || 'gray',
    }))
  }, [watchedCompanies])

  const tierColorMap = {
    green: '#10b981',
    blue: '#22d3ee',
    yellow: '#f59e0b',
    orange: '#f97316',
    red: '#ef4444',
  }

  if (watchlist.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-[calc(100vh-160px)] gap-4">
        <div className="w-20 h-20 rounded-full bg-[#0f1923] flex items-center justify-center">
          <Star size={32} className="text-gray-700" />
        </div>
        <h3 className="text-lg font-semibold text-gray-400">No companies in watchlist</h3>
        <p className="text-sm text-gray-600 text-center max-w-sm">
          Click the star icon next to any company in the Screener to add it to your watchlist for side-by-side comparison.
        </p>
      </div>
    )
  }

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-gray-200">Watchlist</h2>
          <p className="text-xs text-gray-500">{watchedCompanies.length} companies tracked</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => exportToCSV(watchedCompanies, 'watchlist_export.csv')}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-[#0f1923] border border-[#1e293b] rounded-md text-xs text-gray-400 hover:text-cyan-400 hover:border-cyan-400/30 transition-colors"
          >
            <Download size={12} />
            Export CSV
          </button>
          <button
            onClick={clear}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-[#0f1923] border border-red-400/20 rounded-md text-xs text-red-400/60 hover:text-red-400 hover:border-red-400/40 transition-colors"
          >
            <Trash2 size={12} />
            Clear All
          </button>
        </div>
      </div>

      {/* Comparison Chart */}
      {chartData.length > 1 && (
        <div className="bg-[#0f1923] rounded-xl border border-[#1e293b] p-5">
          <h3 className="text-sm font-semibold text-gray-200 mb-4">CQS Comparison</h3>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="name" tick={{ fill: '#94a3b8', fontSize: 10 }} axisLine={{ stroke: '#1e293b' }} />
                <YAxis domain={[0, 100]} tick={{ fill: '#64748b', fontSize: 11 }} axisLine={{ stroke: '#1e293b' }} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f1923', border: '1px solid #1e293b', borderRadius: '8px', color: '#f1f5f9', fontSize: '12px' }}
                />
                <Bar dataKey="score" radius={[4, 4, 0, 0]} barSize={30}>
                  {chartData.map((entry, idx) => (
                    <Cell key={idx} fill={tierColorMap[entry.tier] || '#64748b'} fillOpacity={0.8} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Compact Table */}
      <div className="bg-[#0f1923] rounded-xl border border-[#1e293b] overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-[#1e293b] bg-[#0a1018]">
              <th className="w-10 px-2 py-3" />
              <th className="px-3 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Company</th>
              <th className="px-3 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Sector</th>
              <th className="px-3 py-3 text-center text-xs font-semibold text-gray-500 uppercase tracking-wider">CQS</th>
              <th className="px-3 py-3 text-center text-xs font-semibold text-gray-500 uppercase tracking-wider">Risk</th>
              <th className="px-3 py-3 text-center text-xs font-semibold text-gray-500 uppercase tracking-wider">Target</th>
              <th className="px-3 py-3 text-center text-xs font-semibold text-gray-500 uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody>
            {watchedCompanies.map(company => (
              <tr
                key={company.id}
                className="border-b border-[#1e293b]/50 hover:bg-[#162231] transition-colors"
              >
                <td className="px-2 py-2.5 text-center">
                  <button
                    onClick={() => toggle(company.id)}
                    className="text-amber-400"
                  >
                    <Star size={14} fill="currentColor" />
                  </button>
                </td>
                <td className="px-3 py-2.5">
                  <div className="flex items-center gap-2">
                    <span>{getCountryFlag(company.country)}</span>
                    <span className="font-medium text-gray-200">{company.entity}</span>
                  </div>
                </td>
                <td className="px-3 py-2.5">
                  <span className="px-2 py-0.5 bg-[#1e293b] rounded text-xs text-gray-300">{company.sector}</span>
                </td>
                <td className="px-3 py-2.5 text-center"><CQSBadge cqs={company.cqs} size="sm" /></td>
                <td className="px-3 py-2.5 text-center"><GreenwashingFlag risk={company.risk} size="sm" /></td>
                <td className="px-3 py-2.5 text-center text-gray-300 text-xs">{company.targetYear || '—'}</td>
                <td className="px-3 py-2.5 text-center">
                  <button
                    onClick={() => setSelectedCompany(company)}
                    className="text-gray-600 hover:text-cyan-400 transition-colors"
                  >
                    <Eye size={14} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {selectedCompany && (
        <CompanyDrawer company={selectedCompany} onClose={() => setSelectedCompany(null)} />
      )}
    </div>
  )
}
