import React from 'react'
import { Skeleton } from '@/components/ui/skeleton'

export function LoadingState({ cards = 4 }) {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: cards }).map((_, i) => (
          <Skeleton key={i} className="h-32 rounded-xl border border-slate-200/80 bg-white" />
        ))}
      </div>
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <Skeleton className="h-80 rounded-xl border border-slate-200/80 bg-white" />
        <Skeleton className="h-80 rounded-xl border border-slate-200/80 bg-white" />
      </div>
    </div>
  )
}
