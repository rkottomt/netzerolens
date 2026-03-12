export default function SkeletonTable({ rows = 12, cols = 8 }) {
  return (
    <div className="animate-pulse">
      <div className="grid gap-3">
        <div className="flex gap-4 px-4 py-3 border-b border-[#1e293b]">
          {Array.from({ length: cols }).map((_, i) => (
            <div key={i} className="h-4 bg-[#1e293b] rounded flex-1" />
          ))}
        </div>
        {Array.from({ length: rows }).map((_, row) => (
          <div key={row} className="flex gap-4 px-4 py-3">
            {Array.from({ length: cols }).map((_, col) => (
              <div
                key={col}
                className="h-4 bg-[#0f1923] rounded flex-1"
                style={{ opacity: 1 - row * 0.06 }}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}
