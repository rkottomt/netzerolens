import { useData } from '../context/DataContext'
import { useState } from 'react'
import { Activity, AlertTriangle, Shield, Info } from 'lucide-react'
import MethodologyModal from './MethodologyModal'

export default function TopBar() {
  const { stats, loading } = useData()
  const [showMethodology, setShowMethodology] = useState(false)

  return (
    <>
      <header className="sticky top-0 z-50 bg-[#080d14]/95 backdrop-blur-sm border-b border-[#1e293b]">
        <div className="flex items-center justify-between px-6 py-3">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-400 to-emerald-400 flex items-center justify-center">
                <Activity size={18} className="text-[#080d14]" />
              </div>
              <div>
                <h1 className="text-lg font-bold text-gray-100 leading-tight">NetZeroLens</h1>
                <p className="text-[10px] text-gray-500 leading-tight">Corporate Net Zero Scorecard</p>
              </div>
            </div>
          </div>

          {!loading && stats && (
            <div className="hidden md:flex items-center gap-6">
              <StatChip label="Companies" value={stats.total.toLocaleString()} />
              <StatChip label="Last Update" value="2024" />
              <StatChip
                label="High Risk"
                value={stats.highRisk.toLocaleString()}
                icon={<AlertTriangle size={12} className="text-red-400" />}
                valueClass="text-red-400"
              />
              <StatChip
                label="Avg CQS"
                value={stats.avgCQS.toFixed(1)}
                icon={<Shield size={12} className="text-cyan-400" />}
                valueClass="text-cyan-400"
              />
            </div>
          )}

          <button
            onClick={() => setShowMethodology(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-[#0f1923] border border-[#1e293b] rounded-md text-xs text-gray-400 hover:text-cyan-400 hover:border-cyan-400/30 transition-colors"
          >
            <Info size={12} />
            Methodology
          </button>
        </div>
      </header>

      {showMethodology && <MethodologyModal onClose={() => setShowMethodology(false)} />}
    </>
  )
}

function StatChip({ label, value, icon, valueClass = 'text-gray-200' }) {
  return (
    <div className="flex items-center gap-2 px-3 py-1.5 bg-[#0f1923] rounded-md border border-[#1e293b]">
      {icon}
      <div>
        <p className="text-[10px] text-gray-500 leading-tight">{label}</p>
        <p className={`text-sm font-semibold leading-tight ${valueClass}`}>{value}</p>
      </div>
    </div>
  )
}
