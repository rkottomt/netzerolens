const colorMap = {
  red: 'text-red-400 bg-red-400/10 border-red-400/30',
  amber: 'text-amber-400 bg-amber-400/10 border-amber-400/30',
  green: 'text-emerald-400 bg-emerald-400/10 border-emerald-400/30',
}

export default function GreenwashingFlag({ risk, size = 'md' }) {
  if (!risk) return null

  const classes = colorMap[risk.color] || colorMap.amber
  const sizeClasses = size === 'sm'
    ? 'text-xs px-1.5 py-0.5'
    : 'text-sm px-2.5 py-1'

  return (
    <span className={`inline-flex items-center gap-1 rounded-full border font-medium ${classes} ${sizeClasses}`}>
      <span>{risk.icon}</span>
      <span>{risk.level}</span>
    </span>
  )
}
