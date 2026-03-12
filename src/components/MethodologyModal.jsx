import { X } from 'lucide-react'
import { useEffect } from 'react'

export default function MethodologyModal({ onClose }) {
  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [onClose])

  return (
    <>
      <div className="fixed inset-0 bg-black/60 z-50 animate-fade-in" onClick={onClose} />
      <div className="fixed inset-4 md:inset-y-10 md:inset-x-auto md:left-1/2 md:-translate-x-1/2 md:w-full md:max-w-2xl bg-[#0f1923] border border-[#1e293b] rounded-xl z-50 overflow-y-auto animate-fade-in">
        <div className="sticky top-0 bg-[#0f1923] border-b border-[#1e293b] px-6 py-4 flex items-center justify-between z-10">
          <h2 className="text-lg font-bold text-gray-100">Methodology</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-300">
            <X size={20} />
          </button>
        </div>

        <div className="px-6 py-5 space-y-6 text-sm text-gray-300 leading-relaxed">
          <section>
            <h3 className="text-base font-semibold text-gray-100 mb-3">Commitment Quality Score (CQS)</h3>
            <p className="mb-3">
              The CQS rates each company on a 0–100 scale based on the comprehensiveness
              and ambition of their net zero commitments. Each factor contributes positively
              or negatively to the total score:
            </p>
            <table className="w-full text-xs border border-[#1e293b] rounded overflow-hidden">
              <thead>
                <tr className="bg-[#080d14]">
                  <th className="px-3 py-2 text-left text-gray-400 font-semibold">Factor</th>
                  <th className="px-3 py-2 text-right text-gray-400 font-semibold">Points</th>
                </tr>
              </thead>
              <tbody>
                {[
                  ['Net zero target year set', '+15'],
                  ['Target year ≤ 2040', '+10'],
                  ['Target year ≤ 2050', '+5'],
                  ['Scope 1 covered', '+15'],
                  ['Scope 2 covered', '+10'],
                  ['Scope 3 covered', '+15'],
                  ['Interim milestone targets exist', '+15'],
                  ['Third-party verified', '+10'],
                  ['Policy consistency (no lobbying conflicts)', '+5'],
                  ['No target set', '−30'],
                  ['Target year > 2060', '−10'],
                ].map(([factor, points], i) => (
                  <tr key={i} className="border-t border-[#1e293b]">
                    <td className="px-3 py-2 text-gray-300">{factor}</td>
                    <td className={`px-3 py-2 text-right font-mono ${points.startsWith('−') || points.startsWith('-') ? 'text-red-400' : 'text-emerald-400'}`}>{points}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>

          <section>
            <h3 className="text-base font-semibold text-gray-100 mb-3">CQS Tier Bands</h3>
            <div className="grid grid-cols-5 gap-2 text-xs text-center">
              {[
                { emoji: '🟢', label: 'Leader', range: '80–100', color: 'border-emerald-400/30 bg-emerald-400/5' },
                { emoji: '🔵', label: 'Credible', range: '60–79', color: 'border-cyan-400/30 bg-cyan-400/5' },
                { emoji: '🟡', label: 'Developing', range: '40–59', color: 'border-amber-400/30 bg-amber-400/5' },
                { emoji: '🟠', label: 'Lagging', range: '20–39', color: 'border-orange-400/30 bg-orange-400/5' },
                { emoji: '🔴', label: 'Risk', range: '0–19', color: 'border-red-400/30 bg-red-400/5' },
              ].map(t => (
                <div key={t.label} className={`rounded-lg border p-2 ${t.color}`}>
                  <p className="text-lg mb-0.5">{t.emoji}</p>
                  <p className="font-semibold text-gray-200">{t.label}</p>
                  <p className="text-gray-500">{t.range}</p>
                </div>
              ))}
            </div>
          </section>

          <section>
            <h3 className="text-base font-semibold text-gray-100 mb-3">Greenwashing Risk Flag</h3>
            <p className="mb-3">
              The greenwashing risk flag detects misalignment between stated commitments
              and actual reported data. Three risk levels are assigned:
            </p>

            <div className="space-y-3">
              <RiskBlock
                icon="🚨"
                title="High Risk"
                color="border-red-400/30 bg-red-400/5"
                items={[
                  'Net zero pledge exists but emissions increased YoY > 5%',
                  'Scope 3 not covered despite being a major emissions source',
                  'No interim targets despite target year > 10 years away',
                  'No third-party verification + no reported emissions data',
                ]}
              />
              <RiskBlock
                icon="⚠️"
                title="Medium Risk"
                color="border-amber-400/30 bg-amber-400/5"
                items={[
                  'Emissions flat (< 2% reduction YoY) despite pledge',
                  'Scope 1+2 only, Scope 3 explicitly excluded',
                  'Interim targets exist but no verification',
                ]}
              />
              <RiskBlock
                icon="✅"
                title="Low Risk"
                color="border-emerald-400/30 bg-emerald-400/5"
                items={[
                  'Emissions declining year-over-year',
                  'Full scope coverage (1+2+3)',
                  'Third-party verified with interim targets in place',
                ]}
              />
            </div>
          </section>

          <section>
            <h3 className="text-base font-semibold text-gray-100 mb-3">Data Source</h3>
            <p>
              This scorecard uses the public Net Zero Tracker dataset from{' '}
              <a href="https://zerotracker.net" target="_blank" rel="noopener noreferrer" className="text-cyan-400 hover:underline">
                zerotracker.net
              </a>
              . The dataset tracks corporate net zero commitments globally and is updated periodically.
              No API keys are required — all data is parsed client-side from a bundled CSV file.
            </p>
          </section>

          <section>
            <h3 className="text-base font-semibold text-gray-100 mb-3">Disclaimer</h3>
            <p className="text-gray-500 text-xs">
              The CQS scoring and greenwashing risk flags are algorithmic assessments based on publicly
              available data. They should be used as screening tools, not as definitive judgments.
              Always consult primary sources and expert analysis for investment or policy decisions.
            </p>
          </section>
        </div>
      </div>
    </>
  )
}

function RiskBlock({ icon, title, color, items }) {
  return (
    <div className={`rounded-lg border p-3 ${color}`}>
      <p className="font-semibold text-gray-200 mb-1.5">{icon} {title}</p>
      <ul className="space-y-1">
        {items.map((item, i) => (
          <li key={i} className="text-xs text-gray-400 flex gap-1.5">
            <span className="text-gray-600 flex-shrink-0">•</span>
            {item}
          </li>
        ))}
      </ul>
    </div>
  )
}
