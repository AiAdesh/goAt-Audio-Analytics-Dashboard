import React from 'react'

/**
 * Polished enterprise Recharts tooltip card with tabular numerals.
 */
export function ChartTooltip({
  active,
  payload,
  label,
  labelFormatter,
  valueFormatter,
  nameFormatter,
}) {
  if (!active || !payload || payload.length === 0) return null

  const resolvedLabel = labelFormatter ? labelFormatter(label, payload) : label

  return (
    <div className="min-w-[160px] rounded-xl border border-slate-200/95 bg-white/95 backdrop-blur-sm px-3.5 py-2.5 text-xs shadow-[0_10px_25px_-5px_rgba(15,23,42,0.10),0_4px_10px_-6px_rgba(15,23,42,0.05)]">
      {resolvedLabel !== undefined && resolvedLabel !== null && resolvedLabel !== '' && (
        <div className="mb-1.5 border-b border-slate-100 pb-1.5 font-semibold text-[#0F172A]">
          {resolvedLabel}
        </div>
      )}
      <div className="space-y-1">
        {payload.map((entry, idx) => {
          const color = entry.color || entry.fill || entry.payload?.color || '#2563EB'
          const rawName = entry.name ?? entry.dataKey
          const displayName = nameFormatter ? nameFormatter(rawName, entry) : rawName
          const displayValue = valueFormatter
            ? valueFormatter(entry.value, rawName, entry)
            : entry.value

          return (
            <div
              key={`${entry.dataKey || rawName}-${idx}`}
              className="flex items-center justify-between gap-4"
            >
              <span className="flex items-center gap-2 text-slate-600 truncate max-w-[170px]">
                <span
                  className="h-2 w-2 rounded-full shrink-0"
                  style={{ backgroundColor: color }}
                />
                <span className="truncate">{displayName}</span>
              </span>
              <span className="font-mono-num font-semibold text-[#0F172A] shrink-0">
                {displayValue}
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}
