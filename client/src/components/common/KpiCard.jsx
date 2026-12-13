import React from 'react'
import { Card } from '@/components/ui/card'
import { cn } from '@/lib/utils'

const ACCENT_STYLES = {
  blue: {
    iconBg: 'bg-blue-50 border-blue-200/80 text-blue-600',
    dot: 'bg-blue-600',
  },
  teal: {
    iconBg: 'bg-teal-50 border-teal-200/80 text-teal-600',
    dot: 'bg-teal-600',
  },
  indigo: {
    iconBg: 'bg-indigo-50 border-indigo-200/80 text-indigo-600',
    dot: 'bg-indigo-600',
  },
  amber: {
    iconBg: 'bg-amber-50 border-amber-200/80 text-amber-600',
    dot: 'bg-amber-600',
  },
  slate: {
    iconBg: 'bg-slate-100 border-slate-200 text-slate-600',
    dot: 'bg-slate-500',
  },
}

export function KpiCard({
  title,
  value,
  subtitle,
  icon: Icon,
  accent = 'blue',
  badge,
}) {
  const theme = ACCENT_STYLES[accent] || ACCENT_STYLES.blue

  return (
    <Card className="p-5 transition-all hover:border-slate-300 hover:shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className={cn('h-1.5 w-1.5 rounded-full shrink-0', theme.dot)} />
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 truncate">
              {title}
            </p>
          </div>
          <p className="mt-2.5 text-2xl font-bold tracking-tight text-[#0F172A] font-mono-num">
            {value}
          </p>
          {subtitle && (
            <p className="mt-1 text-xs text-slate-500 truncate">{subtitle}</p>
          )}
        </div>
        {Icon && (
          <div
            className={cn(
              'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border',
              theme.iconBg,
            )}
          >
            <Icon className="h-5 w-5" />
          </div>
        )}
      </div>

      {badge && (
        <div className="mt-3.5 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
          {badge}
        </div>
      )}
    </Card>
  )
}
