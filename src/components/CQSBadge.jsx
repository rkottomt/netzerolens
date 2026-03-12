import { getTierColorClass } from '../utils/cqsCalculator'

export default function CQSBadge({ cqs, size = 'md' }) {
  if (!cqs) return null

  const { score, tier } = cqs
  const colorClass = getTierColorClass(tier.color)
  const sizeClasses = size === 'sm'
    ? 'text-xs px-1.5 py-0.5 gap-1'
    : 'text-sm px-2.5 py-1 gap-1.5'

  return (
    <span className={`inline-flex items-center rounded-full border font-semibold ${colorClass} ${sizeClasses}`}>
      <span>{tier.emoji}</span>
      <span>{score}</span>
    </span>
  )
}
