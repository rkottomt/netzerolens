export default function CQSScoreBreakdown({ factors }) {
  if (!factors || factors.length === 0) return null

  const maxPositive = factors
    .filter(f => f.applied && f.points > 0)
    .reduce((sum, f) => sum + f.points, 0)

  return (
    <div>
      <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Score Breakdown</h4>
      <div className="space-y-1.5">
        {factors.map((factor, i) => (
          <div key={i} className="flex items-center gap-2 text-xs">
            <span className="w-[180px] text-gray-400 truncate flex-shrink-0">{factor.label}</span>
            <div className="flex-1 h-4 bg-[#080d14] rounded-full overflow-hidden relative">
              {factor.applied && factor.points !== 0 && (
                <div
                  className={`h-full rounded-full transition-all ${
                    factor.negative || factor.points < 0
                      ? 'bg-red-500/60'
                      : 'bg-emerald-500/60'
                  }`}
                  style={{ width: `${Math.min(100, (Math.abs(factor.points) / 15) * 100)}%` }}
                />
              )}
            </div>
            <span className={`w-12 text-right font-mono flex-shrink-0 ${
              !factor.applied ? 'text-gray-600'
                : factor.negative || factor.points < 0 ? 'text-red-400'
                : factor.points > 0 ? 'text-emerald-400'
                : 'text-gray-600'
            }`}>
              {factor.applied
                ? `${factor.points > 0 ? '+' : ''}${factor.points}`
                : '—'
              }
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}
