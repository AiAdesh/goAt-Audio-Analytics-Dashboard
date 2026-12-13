import React from 'react'
import { cn } from '@/lib/utils'

/**
 * Dedicated goAt Audio brand lockup container.
 * Uses a crisp custom acoustic soundwave emblem paired with navy/blue typography.
 */
export function BrandLogo({ compact = false, className }) {
  return (
    <div
      className={cn(
        'flex items-center gap-3 rounded-xl border border-slate-200/90 bg-slate-50/70 px-3 py-2.5',
        compact && 'px-2.5 py-2',
        className,
      )}
    >
      {/* Emblem Mark */}
      <div
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#0F172A] text-white shadow-xs ring-1 ring-blue-500/20"
        aria-hidden="true"
      >
        <svg
          viewBox="0 0 24 24"
          className="h-5 w-5"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <rect x="3" y="9" width="2.4" height="6" rx="1.2" fill="#60A5FA" />
          <rect x="7.2" y="5" width="2.4" height="14" rx="1.2" fill="#FFFFFF" />
          <rect x="11.4" y="3" width="2.4" height="18" rx="1.2" fill="#3B82F6" />
          <rect x="15.6" y="7" width="2.4" height="10" rx="1.2" fill="#FFFFFF" />
          <rect x="19.8" y="10" width="2.2" height="4" rx="1.1" fill="#60A5FA" />
        </svg>
      </div>

      {/* Wordmark */}
      {!compact && (
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[15px] font-bold tracking-tight text-[#0F172A] leading-none">
              goAt <span className="text-blue-600">Audio</span>
            </span>
            <span className="rounded-md border border-blue-200/80 bg-blue-50 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-blue-700">
              Suite
            </span>
          </div>
          <p className="mt-1 text-[11px] font-medium text-slate-500 truncate leading-none">
            Customer Intelligence
          </p>
        </div>
      )}
    </div>
  )
}
