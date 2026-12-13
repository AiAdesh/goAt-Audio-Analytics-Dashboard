import React from 'react'
import { useLocation } from 'react-router-dom'
import { Filter, Menu, RotateCcw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

const ROUTE_META = {
  '/': {
    title: 'Executive Overview',
    subtitle: 'Unified business snapshot, revenue velocity, and segment contribution (INR ₹)',
  },
  '/customer-analytics': {
    title: 'Customer Analytics',
    subtitle: 'Regional footprint, spending behavior across cohorts, and city benchmarks',
  },
  '/segmentation': {
    title: 'Customer Segmentation',
    subtitle: 'K-Means (k=4) cluster personas, multi-axis radar comparison, and distribution',
  },
  '/products': {
    title: 'Revenue & Product Analytics',
    subtitle: 'SKU-level sales performance, catalog revenue mix, and monthly product trends',
  },
  '/reviews-support': {
    title: 'Reviews & Support',
    subtitle: 'Customer satisfaction ratings, review sentiment, and support SLA resolution tracking',
  },
  '/drift': {
    title: 'Drift Monitoring',
    subtitle: 'Spending cohort splits, histograms, and 2025 vs 2026 statistical drift checks',
  },
  '/explorer': {
    title: 'Customer Data Explorer',
    subtitle: 'Searchable 6,000-customer directory with CSV export and 360° profile inspection',
  },
}

export function TopBar({
  filters,
  filterOptions,
  onChangeFilter,
  onResetFilters,
  onOpenMobileMenu,
}) {
  const { pathname } = useLocation()
  const meta = ROUTE_META[pathname] || ROUTE_META['/']
  const hasFilters = filters.city !== 'all' || filters.segment !== 'all'

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-md px-4 sm:px-6 lg:px-8 py-3.5">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="flex items-start gap-3">
          <Button
            variant="outline"
            size="icon"
            onClick={onOpenMobileMenu}
            className="lg:hidden mt-0.5 h-8 w-8"
            aria-label="Open navigation menu"
          >
            <Menu className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-lg sm:text-xl font-bold tracking-tight text-[#0F172A]">
              {meta.title}
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">{meta.subtitle}</p>
          </div>
        </div>

        {/* Global Cross-Filters */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 mr-1">
            <Filter className="h-3.5 w-3.5 text-blue-600" />
            <span className="hidden sm:inline">Scope:</span>
          </div>

          <Select
            value={filters.city}
            onValueChange={(val) => onChangeFilter('city', val)}
          >
            <SelectTrigger className="w-[150px] h-8" aria-label="Filter by city">
              <SelectValue placeholder="All Cities" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Cities</SelectItem>
              {(filterOptions?.cities || []).map((c) => (
                <SelectItem key={c} value={c}>
                  {c}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            value={filters.segment}
            onValueChange={(val) => onChangeFilter('segment', val)}
          >
            <SelectTrigger className="w-[210px] h-8" aria-label="Filter by segment">
              <SelectValue placeholder="All Segments" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Segments</SelectItem>
              {(filterOptions?.segments || []).map((s) => (
                <SelectItem key={s.segment} value={String(s.segment)}>
                  Seg {s.segment}: {s.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {hasFilters && (
            <Button
              variant="outline"
              size="sm"
              onClick={onResetFilters}
              className="h-8 border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-100 hover:text-blue-800"
            >
              <RotateCcw className="h-3 w-3" />
              Reset
            </Button>
          )}
        </div>
      </div>
    </header>
  )
}
