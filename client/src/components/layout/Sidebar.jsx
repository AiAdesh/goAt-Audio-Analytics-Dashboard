import React from 'react'
import { NavLink } from 'react-router-dom'
import {
  Activity,
  AudioWaveform,
  Database,
  Headphones,
  Layers,
  LayoutDashboard,
  MessageSquareHeart,
  Users,
  X,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { formatNumber } from '@/utils/formatters'

export const NAV_ITEMS = [
  {
    to: '/',
    label: 'Executive Overview',
    hint: 'Business KPIs & trends',
    icon: LayoutDashboard,
    end: true,
  },
  {
    to: '/customer-analytics',
    label: 'Customer Analytics',
    hint: 'Cities, cohorts & spend',
    icon: Users,
  },
  {
    to: '/segmentation',
    label: 'Customer Segmentation',
    hint: 'K-Means (k=4) clusters',
    icon: Layers,
  },
  {
    to: '/products',
    label: 'Revenue & Products',
    hint: 'Catalog SKU telemetry',
    icon: Headphones,
  },
  {
    to: '/reviews-support',
    label: 'Reviews & Support',
    hint: 'Sentiment & ticket SLA',
    icon: MessageSquareHeart,
  },
  {
    to: '/drift',
    label: 'Drift Monitoring',
    hint: 'KS-test, PSI & cohorts',
    icon: Activity,
  },
  {
    to: '/explorer',
    label: 'Customer Data Explorer',
    hint: 'Ledger & 360° profiles',
    icon: Database,
  },
]

export function Sidebar({ health, mobileOpen, onCloseMobile }) {
  const navContent = (
    <div className="flex h-full flex-col bg-white border-r border-slate-200">
      {/* Brand Header */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200/80">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600 text-white shadow-sm shadow-blue-600/20">
            <AudioWaveform className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-sm font-bold tracking-tight text-[#0F172A]">
                goAt Audio
              </span>
              <span className="rounded-md bg-blue-50 px-1.5 py-0.5 text-[10px] font-semibold text-blue-700 border border-blue-200">
                SAAS
              </span>
            </div>
            <p className="text-[11px] text-slate-500">Customer Analytics</p>
          </div>
        </div>
        {onCloseMobile && (
          <button
            onClick={onCloseMobile}
            className="lg:hidden rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
            aria-label="Close navigation"
          >
            <X className="h-5 w-5" />
          </button>
        )}
      </div>

      {/* Workspace Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto" aria-label="Main navigation">
        <p className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-widest text-slate-400">
          Workspace
        </p>
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => onCloseMobile?.()}
              className={({ isActive }) =>
                cn(
                  'group flex items-center justify-between rounded-lg px-3 py-2.5 transition-all border',
                  isActive
                    ? 'bg-blue-50/90 text-blue-700 border-blue-200/80 shadow-[0_1px_2px_rgba(37,99,235,0.06)]'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-[#0F172A] border-transparent',
                )
              }
            >
              {({ isActive }) => (
                <>
                  <div className="flex items-center gap-3 min-w-0">
                    <Icon
                      className={cn(
                        'h-4 w-4 shrink-0 transition-colors',
                        isActive
                          ? 'text-blue-600'
                          : 'text-slate-400 group-hover:text-slate-700',
                      )}
                    />
                    <div className="min-w-0">
                      <div className="text-[13px] font-semibold truncate leading-tight">
                        {item.label}
                      </div>
                      <div
                        className={cn(
                          'text-[10px] truncate mt-0.5',
                          isActive ? 'text-blue-600/80' : 'text-slate-400',
                        )}
                      >
                        {item.hint}
                      </div>
                    </div>
                  </div>
                  {isActive && (
                    <span className="h-1.5 w-1.5 rounded-full bg-blue-600 shrink-0" />
                  )}
                </>
              )}
            </NavLink>
          )
        })}
      </nav>

      {/* FastAPI Status Footer */}
      <div className="p-4 border-t border-slate-200/80">
        <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-3">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-slate-700">
              FastAPI Engine
            </span>
            <span
              className={cn(
                'inline-flex items-center gap-1.5 text-[10px] font-semibold',
                health?.status === 'ok' ? 'text-emerald-600' : 'text-amber-600',
              )}
            >
              <span
                className={cn(
                  'h-1.5 w-1.5 rounded-full',
                  health?.status === 'ok'
                    ? 'bg-emerald-500 animate-pulse'
                    : 'bg-amber-500',
                )}
              />
              {health?.status === 'ok' ? 'CONNECTED' : 'CONNECTING'}
            </span>
          </div>
          {health?.datasets && (
            <div className="mt-2.5 grid grid-cols-2 gap-x-2 gap-y-1 text-[10px] text-slate-500 font-mono-num">
              <div>Cust: {formatNumber(health.datasets.customers)}</div>
              <div>Orders: {formatNumber(health.datasets.orders)}</div>
              <div>Reviews: {formatNumber(health.datasets.reviews)}</div>
              <div>Tickets: {formatNumber(health.datasets.tickets)}</div>
            </div>
          )}
        </div>
      </div>
    </div>
  )

  return (
    <>
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
        {navContent}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/35 backdrop-blur-[2px]"
            onClick={onCloseMobile}
          />
          <div className="relative z-10 w-64 max-w-[80vw] h-full">{navContent}</div>
        </div>
      )}
    </>
  )
}
