import { useMemo } from 'react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell, Legend
} from 'recharts'
import { useData } from '../context/DataContext'
import { Shield, Target, Eye, CheckCircle, TrendingUp } from 'lucide-react'
import SectorLeaderboard from './SectorLeaderboard'
import CountryHeatmap from './CountryHeatmap'

const TIER_COLORS = {
  Leader: '#10b981',
  Credible: '#22d3ee',
  Developing: '#f59e0b',
  Lagging: '#f97316',
  Risk: '#ef4444',
}

const RISK_COLORS = {
  High: '#ef4444',
  Medium: '#f59e0b',
  Low: '#10b981',
}

export default function MarketIntelligence() {
  const { data, stats } = useData()

  const tierData = useMemo(() => {
    const counts = { Leader: 0, Credible: 0, Developing: 0, Lagging: 0, Risk: 0 }
    data.forEach(c => {
      const tier = c.cqs?.tier?.label
      if (tier && counts[tier] !== undefined) counts[tier]++
    })
    return Object.entries(counts).map(([name, value]) => ({ name, value, fill: TIER_COLORS[name] }))
  }, [data])

  const riskData = useMemo(() => {
    const counts = { High: 0, Medium: 0, Low: 0 }
    data.forEach(c => {
      const level = c.risk?.level
      if (level && counts[level] !== undefined) counts[level]++
    })
    return Object.entries(counts).map(([name, value]) => ({ name, value, fill: RISK_COLORS[name] }))
  }, [data])

  const targetYearData = useMemo(() => {
    const bins = {}
    for (let y = 2025; y <= 2070; y += 5) {
      bins[`${y}-${y + 4}`] = 0
    }
    data.forEach(c => {
      if (!c.targetYear) return
      const y = c.targetYear
      for (let start = 2025; start <= 2070; start += 5) {
        if (y >= start && y < start + 5) {
          bins[`${start}-${start + 4}`]++
          break
        }
      }
    })
    return Object.entries(bins).map(([range, count]) => ({ range, count }))
  }, [data])

  const scopeBySectoData = useMemo(() => {
    const map = {}
    data.forEach(c => {
      if (!c.sector) return
      if (!map[c.sector]) map[c.sector] = { scope1Only: 0, scope12: 0, scope123: 0, total: 0 }
      const s1 = c.scope1?.toLowerCase() === 'yes'
      const s2 = c.scope2?.toLowerCase() === 'yes'
      const s3 = c.scope3?.toLowerCase() === 'yes'
      if (s1 && s2 && s3) map[c.sector].scope123++
      else if (s1 && s2) map[c.sector].scope12++
      else if (s1) map[c.sector].scope1Only++
      map[c.sector].total++
    })

    return Object.entries(map)
      .filter(([_, d]) => d.total > 5)
      .map(([sector, d]) => ({
        sector: sector.length > 15 ? sector.slice(0, 13) + '…' : sector,
        'Scope 1 Only': Math.round((d.scope1Only / d.total) * 100),
        'Scope 1+2': Math.round((d.scope12 / d.total) * 100),
        'Scope 1+2+3': Math.round((d.scope123 / d.total) * 100),
      }))
      .sort((a, b) => b['Scope 1+2+3'] - a['Scope 1+2+3'])
  }, [data])

  if (!stats) return null

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Summary Stats */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        <StatCard icon={<TrendingUp size={16} />} label="Total Companies" value={stats.total.toLocaleString()} color="text-cyan-400" />
        <StatCard icon={<Target size={16} />} label="With Net Zero Targets" value={`${stats.pctWithTargets.toFixed(1)}%`} color="text-emerald-400" />
        <StatCard icon={<Eye size={16} />} label="Scope 3 Coverage" value={`${stats.pctScope3.toFixed(1)}%`} color="text-amber-400" />
        <StatCard icon={<CheckCircle size={16} />} label="Third-Party Verified" value={`${stats.pctVerified.toFixed(1)}%`} color="text-cyan-400" />
        <StatCard icon={<Shield size={16} />} label="Avg CQS Score" value={stats.avgCQS.toFixed(1)} color="text-emerald-400" />
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Credibility Distribution */}
        <div className="bg-[#0f1923] rounded-xl border border-[#1e293b] p-5">
          <h3 className="text-sm font-semibold text-gray-200 mb-4">Credibility Distribution</h3>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={tierData} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="name" tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={{ stroke: '#1e293b' }} />
                <YAxis tick={{ fill: '#64748b', fontSize: 11 }} axisLine={{ stroke: '#1e293b' }} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f1923', border: '1px solid #1e293b', borderRadius: '8px', color: '#f1f5f9', fontSize: '12px' }}
                />
                <Bar dataKey="value" radius={[4, 4, 0, 0]} barSize={36}>
                  {tierData.map((entry, idx) => (
                    <Cell key={idx} fill={entry.fill} fillOpacity={0.8} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Risk Breakdown */}
        <div className="bg-[#0f1923] rounded-xl border border-[#1e293b] p-5">
          <h3 className="text-sm font-semibold text-gray-200 mb-4">Greenwashing Risk Breakdown</h3>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={riskData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={3}
                  dataKey="value"
                  stroke="none"
                >
                  {riskData.map((entry, idx) => (
                    <Cell key={idx} fill={entry.fill} fillOpacity={0.8} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f1923', border: '1px solid #1e293b', borderRadius: '8px', color: '#f1f5f9', fontSize: '12px' }}
                />
                <Legend
                  formatter={(value) => <span className="text-xs text-gray-400">{value}</span>}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Target Year Distribution */}
        <div className="bg-[#0f1923] rounded-xl border border-[#1e293b] p-5">
          <h3 className="text-sm font-semibold text-gray-200 mb-4">Target Year Distribution</h3>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={targetYearData} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="range" tick={{ fill: '#94a3b8', fontSize: 9 }} axisLine={{ stroke: '#1e293b' }} angle={-30} textAnchor="end" height={50} />
                <YAxis tick={{ fill: '#64748b', fontSize: 11 }} axisLine={{ stroke: '#1e293b' }} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f1923', border: '1px solid #1e293b', borderRadius: '8px', color: '#f1f5f9', fontSize: '12px' }}
                />
                <Bar dataKey="count" fill="#22d3ee" fillOpacity={0.7} radius={[4, 4, 0, 0]} barSize={30} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Scope Coverage Gaps */}
        <div className="bg-[#0f1923] rounded-xl border border-[#1e293b] p-5">
          <h3 className="text-sm font-semibold text-gray-200 mb-4">Scope Coverage Gaps by Sector</h3>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={scopeBySectoData} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="sector" tick={{ fill: '#94a3b8', fontSize: 8 }} axisLine={{ stroke: '#1e293b' }} angle={-45} textAnchor="end" height={60} />
                <YAxis tick={{ fill: '#64748b', fontSize: 11 }} axisLine={{ stroke: '#1e293b' }} unit="%" />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f1923', border: '1px solid #1e293b', borderRadius: '8px', color: '#f1f5f9', fontSize: '12px' }}
                />
                <Legend
                  formatter={(value) => <span className="text-[10px] text-gray-400">{value}</span>}
                />
                <Bar dataKey="Scope 1 Only" fill="#f97316" fillOpacity={0.7} stackId="a" barSize={20} />
                <Bar dataKey="Scope 1+2" fill="#f59e0b" fillOpacity={0.7} stackId="a" barSize={20} />
                <Bar dataKey="Scope 1+2+3" fill="#10b981" fillOpacity={0.7} stackId="a" radius={[4, 4, 0, 0]} barSize={20} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Sector Leaderboard */}
      <SectorLeaderboard />

      {/* Country Heatmap */}
      <CountryHeatmap />
    </div>
  )
}

function StatCard({ icon, label, value, color }) {
  return (
    <div className="bg-[#0f1923] rounded-xl border border-[#1e293b] p-4">
      <div className="flex items-center gap-2 mb-2">
        <span className={color}>{icon}</span>
        <span className="text-[10px] text-gray-500 uppercase tracking-wider">{label}</span>
      </div>
      <p className={`text-2xl font-bold ${color}`}>{value}</p>
    </div>
  )
}
