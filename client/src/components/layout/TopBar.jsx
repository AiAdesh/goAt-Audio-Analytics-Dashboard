
import React from 'react'
import { useLocation } from 'react-router-dom'
import {
  Menu,
  RotateCcw,
  ChevronRight,
  MapPin,
  Layers,
  SlidersHorizontal,
  Sun,
  Moon,
} from 'lucide-react'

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
    subtitle: 'Your business performance at a glance.',
    section: 'Dashboard',
  },
  '/customer-analytics': {
    title: 'Customer Analytics',
    subtitle: 'Understand your audience, behavior and regional performance.',
    section: 'Customers',
  },
  '/segmentation': {
    title: 'Customer Segmentation',
    subtitle: 'Explore customer personas and behavioral clusters.',
    section: 'Customers',
  },
  '/products': {
    title: 'Revenue & Product Analytics',
    subtitle: 'Track product performance, sales and revenue contribution.',
    section: 'Commerce',
  },
  '/reviews-support': {
    title: 'Reviews & Support',
    subtitle: 'Monitor customer satisfaction and support performance.',
    section: 'Experience',
  },
  '/drift': {
    title: 'Drift Monitoring',
    subtitle: 'Monitor statistical drift and changing customer behavior.',
    section: 'Intelligence',
  },
  '/explorer': {
    title: 'Customer Data Explorer',
    subtitle: 'Search and inspect your customer records.',
    section: 'Data',
  },
}

export function TopBar({
  filters,
  filterOptions,
  onChangeFilter,
  onResetFilters,
  onOpenMobileMenu,
  theme = 'light',
  onToggleTheme,
}) {
  const { pathname } = useLocation()
  const meta = ROUTE_META[pathname] || ROUTE_META['/']
  const isDark = theme === 'dark'

  const hasFilters =
    filters.city !== 'all' || filters.segment !== 'all'

  return (
    <header
      className={`sticky top-0 z-30 border-b backdrop-blur-xl ${
        isDark
          ? 'border-slate-800 bg-[#111827]/90'
          : 'border-slate-200/80 bg-white/90'
      }`}
    >
      <div className="flex min-h-[88px] flex-col justify-center gap-4 px-4 py-4 sm:px-6 xl:flex-row xl:items-center xl:justify-between xl:px-8">

        {/* Page Identity */}
        <div className="flex min-w-0 items-start gap-3">
          <Button
            variant="outline"
            size="icon"
            onClick={onOpenMobileMenu}
            className={`mt-1 h-9 w-9 shrink-0 rounded-xl lg:hidden ${
              isDark
                ? 'border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700'
                : 'border-slate-200'
            }`}
            aria-label="Open navigation menu"
          >
            <Menu className="h-4 w-4" />
          </Button>

          <div className="min-w-0">
            <div className={`mb-1 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.13em] ${
              isDark ? 'text-slate-500' : 'text-slate-400'
            }`}>
              <span>goAt Audio</span>
              <ChevronRight className="h-3 w-3" />
              <span className="text-blue-500">{meta.section}</span>
            </div>

            <h1 className={`text-xl font-bold tracking-tight sm:text-[23px] ${
              isDark ? 'text-white' : 'text-slate-950'
            }`}>
              {meta.title}
            </h1>

            <p className={`mt-1 text-[11px] leading-relaxed sm:text-xs ${
              isDark ? 'text-slate-400' : 'text-slate-500'
            }`}>
              {meta.subtitle}
            </p>
          </div>
        </div>

        {/* Global Filters and Theme */}
        <div className="flex flex-wrap items-center gap-2">

          <div className={`mr-1 flex items-center gap-2 text-[11px] font-semibold ${
            isDark ? 'text-slate-400' : 'text-slate-500'
          }`}>
            <SlidersHorizontal className="h-4 w-4 text-slate-400" />
            <span className="hidden sm:inline">FILTER DATA</span>
          </div>

          <div className={`flex h-9 items-center gap-2 rounded-xl border px-2.5 ${
            isDark
              ? 'border-slate-700 bg-slate-800'
              : 'border-slate-200 bg-slate-50'
          }`}>
            <MapPin className="h-3.5 w-3.5 text-slate-400" />

            <Select
              value={filters.city}
              onValueChange={(val) => onChangeFilter('city', val)}
            >
              <SelectTrigger className={`h-8 w-[115px] border-0 bg-transparent px-0 text-xs font-medium shadow-none focus:ring-0 ${
                isDark ? 'text-slate-200' : 'text-slate-700'
              }`}>
                <SelectValue placeholder="All Cities" />
              </SelectTrigger>

              <SelectContent>
                <SelectItem value="all">All Cities</SelectItem>
                {(filterOptions?.cities || []).map((city) => (
                  <SelectItem key={city} value={city}>
                    {city}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className={`flex h-9 items-center gap-2 rounded-xl border px-2.5 ${
            isDark
              ? 'border-slate-700 bg-slate-800'
              : 'border-slate-200 bg-slate-50'
          }`}>
            <Layers className="h-3.5 w-3.5 text-slate-400" />

            <Select
              value={filters.segment}
              onValueChange={(val) => onChangeFilter('segment', val)}
            >
              <SelectTrigger className={`h-8 w-[160px] border-0 bg-transparent px-0 text-xs font-medium shadow-none focus:ring-0 ${
                isDark ? 'text-slate-200' : 'text-slate-700'
              }`}>
                <SelectValue placeholder="All Segments" />
              </SelectTrigger>

              <SelectContent>
                <SelectItem value="all">All Segments</SelectItem>
                {(filterOptions?.segments || []).map((segment) => (
                  <SelectItem
                    key={segment.segment}
                    value={String(segment.segment)}
                  >
                    Seg {segment.segment}: {segment.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {hasFilters && (
            <Button
              variant="outline"
              size="sm"
              onClick={onResetFilters}
              className={`h-9 gap-1.5 rounded-xl px-3 text-xs font-semibold ${
                isDark
                  ? 'border-blue-900 bg-blue-950/50 text-blue-300 hover:bg-blue-900/60'
                  : 'border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-100'
              }`}
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </Button>
          )}

          {/* Theme Toggle */}
          <Button
            variant="outline"
            size="sm"
            onClick={onToggleTheme}
            className={`h-9 gap-2 rounded-xl px-3 text-xs font-semibold ${
              isDark
                ? 'border-slate-700 bg-slate-800 text-amber-300 hover:bg-slate-700'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
            }`}
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          >
            {isDark ? (
              <>
                <Sun className="h-4 w-4" />
                <span>Light</span>
              </>
            ) : (
              <>
                <Moon className="h-4 w-4" />
                <span>Dark</span>
              </>
            )}
          </Button>

        </div>
      </div>
    </header>
  )
}  