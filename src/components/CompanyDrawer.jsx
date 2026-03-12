import { useEffect } from 'react'
import { X, Shield, Target, CheckCircle, AlertTriangle, TrendingDown } from 'lucide-react'
import CQSBadge from './CQSBadge'
import GreenwashingFlag from './GreenwashingFlag'
import EmissionsTrajectoryChart from './EmissionsTrajectoryChart'
import CQSScoreBreakdown from './CQSScoreBreakdown'
import { getCountryFlag } from '../utils/formatters'
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts'

export default function CompanyDrawer({ company, onClose }) {
  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [onClose])

  if (!company) return null

  const cqs = company.cqs
  const risk = company.risk

  return (
    <>
      <div className="fixed inset-0 bg-black/60 z-40 animate-fade-in" onClick={onClose} />
      <div className="fixed right-0 top-0 bottom-0 w-full max-w-2xl bg-[#0f1923] border-l border-[#1e293b] z-50 overflow-y-auto animate-slide-in">
        <div className="sticky top-0 bg-[#0f1923] border-b border-[#1e293b] px-6 py-4 flex items-start justify-between z-10">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-lg">{getCountryFlag(company.country)}</span>
              <h2 className="text-xl font-bold text-gray-100">{company.entity}</h2>
            </div>
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 bg-[#1e293b] rounded text-xs text-gray-400">{company.sector}</span>
              <span className="text-xs text-gray-500">{company.country}</span>
            </div>
          </div>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-300 mt-1">
            <X size={20} />
          </button>
        </div>

        <div className="px-6 py-5 space-y-6">
          {/* Score + Risk header */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-[#080d14] rounded-xl border border-[#1e293b] p-4 flex flex-col items-center">
              <p className="text-[10px] text-gray-500 uppercase tracking-wider mb-2">CQS Score</p>
              <GaugeChart score={cqs?.score || 0} tier={cqs?.tier} />
              <div className="mt-2">
                <CQSBadge cqs={cqs} />
              </div>
            </div>

            <div className="bg-[#080d14] rounded-xl border border-[#1e293b] p-4">
              <p className="text-[10px] text-gray-500 uppercase tracking-wider mb-2">Greenwashing Risk</p>
              <div className="mb-3">
                <GreenwashingFlag risk={risk} />
              </div>
              <div className="space-y-1.5">
                {risk?.reasons?.map((reason, i) => (
                  <p key={i} className="text-xs text-gray-400 leading-relaxed flex gap-1.5">
                    <span className="text-gray-600 flex-shrink-0">•</span>
                    {reason}
                  </p>
                ))}
              </div>
            </div>
          </div>

          {/* Commitment Profile */}
          <div className="bg-[#080d14] rounded-xl border border-[#1e293b] p-4">
            <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3 flex items-center gap-1.5">
              <Target size={12} className="text-cyan-400" />
              Commitment Profile
            </h3>
            <div className="grid grid-cols-2 gap-x-6 gap-y-3">
              <ProfileRow label="Target Year" value={company.targetYear || 'Not set'} />
              <ProfileRow label="Target Status" value={company.targetStatus} />
              <ProfileRow label="Scope 1" value={company.scope1} chip chipColor={chipColor(company.scope1)} />
              <ProfileRow label="Scope 2" value={company.scope2} chip chipColor={chipColor(company.scope2)} />
              <ProfileRow label="Scope 3" value={company.scope3} chip chipColor={chipColor(company.scope3)} />
              <ProfileRow
                label="Interim Targets"
                value={company.interimTargets}
                icon={company.interimTargets?.toLowerCase() === 'yes' ? <CheckCircle size={12} className="text-emerald-400" /> : null}
              />
              <ProfileRow
                label="Verified"
                value={company.thirdPartyVerified}
                icon={company.thirdPartyVerified?.toLowerCase() === 'yes' ? <Shield size={12} className="text-emerald-400" /> : null}
              />
              <ProfileRow
                label="Policy Consistency"
                value={company.policyConsistency}
                icon={company.policyConsistency?.toLowerCase() === 'yes' ? <CheckCircle size={12} className="text-emerald-400" /> : null}
              />
            </div>

            {company.interimTargets?.toLowerCase() === 'yes' && company.targetYear && (
              <div className="mt-4 border-t border-[#1e293b] pt-3">
                <p className="text-[10px] text-gray-500 uppercase tracking-wider mb-2">Interim Milestones Timeline</p>
                <InterimTimeline targetYear={company.targetYear} />
              </div>
            )}
          </div>

          {/* Emissions Trajectory */}
          <div className="bg-[#080d14] rounded-xl border border-[#1e293b] p-4">
            <EmissionsTrajectoryChart company={company} />
          </div>

          {/* CQS Breakdown */}
          <div className="bg-[#080d14] rounded-xl border border-[#1e293b] p-4">
            <CQSScoreBreakdown factors={cqs?.factors} />
          </div>
        </div>
      </div>
    </>
  )
}

function GaugeChart({ score, tier }) {
  const data = [
    { value: score },
    { value: 100 - score },
  ]

  const colorMap = {
    green: '#10b981',
    blue: '#22d3ee',
    yellow: '#f59e0b',
    orange: '#f97316',
    red: '#ef4444',
  }

  const color = colorMap[tier?.color] || '#64748b'

  return (
    <div className="relative w-28 h-20">
      <ResponsiveContainer width="100%" height={80}>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="100%"
            startAngle={180}
            endAngle={0}
            innerRadius={40}
            outerRadius={55}
            paddingAngle={0}
            dataKey="value"
            stroke="none"
          >
            <Cell fill={color} />
            <Cell fill="#1e293b" />
          </Pie>
        </PieChart>
      </ResponsiveContainer>
      <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 text-center">
        <span className="text-2xl font-bold" style={{ color }}>{score}</span>
      </div>
    </div>
  )
}

function ProfileRow({ label, value, chip, chipColor, icon }) {
  const displayVal = value || '—'
  return (
    <div className="flex items-center justify-between">
      <span className="text-xs text-gray-500">{label}</span>
      <div className="flex items-center gap-1.5">
        {icon}
        {chip ? (
          <span className={`px-2 py-0.5 rounded text-xs font-medium ${chipColor}`}>{displayVal}</span>
        ) : (
          <span className="text-xs text-gray-300">{displayVal}</span>
        )}
      </div>
    </div>
  )
}

function chipColor(val) {
  const v = val?.toLowerCase()
  if (v === 'yes') return 'bg-emerald-400/10 text-emerald-400 border border-emerald-400/30'
  if (v === 'partial') return 'bg-amber-400/10 text-amber-400 border border-amber-400/30'
  return 'bg-[#1e293b] text-gray-500'
}

function InterimTimeline({ targetYear }) {
  const now = 2024
  const milestones = []
  const step = Math.max(5, Math.ceil((targetYear - now) / 4))
  for (let y = now + step; y < targetYear; y += step) {
    milestones.push(y)
  }
  milestones.push(targetYear)

  return (
    <div className="flex items-center gap-1">
      <div className="flex items-center gap-0.5">
        <div className="w-2 h-2 rounded-full bg-cyan-400" />
        <span className="text-[10px] text-gray-500 mr-1">{now}</span>
      </div>
      {milestones.map((year, i) => (
        <div key={year} className="flex items-center gap-0.5">
          <div className="w-8 h-px bg-[#1e293b]" />
          <div className={`w-2 h-2 rounded-full ${i === milestones.length - 1 ? 'bg-emerald-400' : 'bg-[#1e293b] border border-gray-600'}`} />
          <span className="text-[10px] text-gray-500 ml-0.5">{year}</span>
        </div>
      ))}
    </div>
  )
}
