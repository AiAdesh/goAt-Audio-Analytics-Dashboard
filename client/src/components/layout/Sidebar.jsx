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
  ChevronRight,
  Radio,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { formatNumber } from '@/utils/formatters'

export const NAV_ITEMS = [
  {
    to: '/',
    label: 'Overview',
    hint: 'Business performance',
    icon: LayoutDashboard,
    end: true,
  },
  {
    to: '/customer-analytics',
    label: 'Customer Analytics',
    hint: 'Audience insights',
    icon: Users,
  },
  {
    to: '/segmentation',
    label: 'Segmentation',
    hint: 'Customer clusters',
    icon: Layers,
  },
  {
    to: '/products',
    label: 'Revenue & Products',
    hint: 'Sales performance',
    icon: Headphones,
  },
  {
    to: '/reviews-support',
    label: 'Reviews & Support',
    hint: 'Customer experience',
    icon: MessageSquareHeart,
  },
  {
    to: '/drift',
    label: 'Drift Monitoring',
    hint: 'Model performance',
    icon: Activity,
  },
  {
    to: '/explorer',
    label: 'Data Explorer',
    hint: 'Customer records',
    icon: Database,
  },
]

export function Sidebar({ health, mobileOpen, onCloseMobile }) {
  const connected = health?.status === 'ok'

  const navContent = (
    <div className="flex h-full flex-col bg-white border-r border-slate-200/80">

      {/* Brand */}
      <div className="px-5 pt-6 pb-6">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-950 text-white shadow-lg shadow-slate-900/10">
            <AudioWaveform className="h-6 w-6" strokeWidth={1.8} />
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1">
              <span className="text-[19px] font-extrabold tracking-tight text-slate-950">
                goAt
              </span>
              <span className="text-[19px] font-medium tracking-tight text-slate-500">
                Audio
              </span>
            </div>
            <p className="text-[11px] font-medium tracking-wide text-slate-400">
              ANALYTICS PLATFORM
            </p>
          </div>

          {onCloseMobile && (
            <button
              onClick={onCloseMobile}
              className="lg:hidden rounded-lg p-2 text-slate-400 hover:bg-slate-100"
              aria-label="Close navigation"
            >
              <X className="h-5 w-5" />
            </button>
          )}
        </div>
      </div>

      {/* Workspace */}
      <div className="px-5 mb-3">
        <div className="flex items-center justify-between">
          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">
            Workspace
          </p>
          <span className="text-[10px] font-semibold text-slate-400">
            07 MODULES
          </span>
        </div>
      </div>

      {/* Navigation */}
      <nav
        className="flex-1 px-3 space-y-1 overflow-y-auto"
        aria-label="Main navigation"
      >
        {NAV_ITEMS.map((item, index) => {
          const Icon = item.icon

          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => onCloseMobile?.()}
              className={({ isActive }) =>
                cn(
                  'group relative flex items-center gap-3 rounded-xl px-3 py-3 transition-all duration-200',
                  isActive
                    ? 'bg-blue-50 text-blue-700'
                    : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900',
                )
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <span className="absolute left-0 top-3 bottom-3 w-[3px] rounded-r-full bg-blue-600" />
                  )}

                  <div
                    className={cn(
                      'flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-all',
                      isActive
                        ? 'bg-blue-600 text-white shadow-md shadow-blue-600/20'
                        : 'bg-slate-100/80 text-slate-500 group-hover:bg-slate-200/70 group-hover:text-slate-800',
                    )}
                  >
                    <Icon className="h-[17px] w-[17px]" strokeWidth={1.9} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[12.5px] font-semibold leading-5">
                      {item.label}
                    </p>
                    <p
                      className={cn(
                        'truncate text-[10.5px] leading-4',
                        isActive ? 'text-blue-600/75' : 'text-slate-400',
                      )}
                    >
                      {item.hint}
                    </p>
                  </div>

                  {isActive && (
                    <ChevronRight className="h-4 w-4 shrink-0 text-blue-500" />
                  )}
                </>
              )}
            </NavLink>
          )
        })}
      </nav>

      {/* System Status */}
      <div className="p-4 mt-4">
        <div className="rounded-2xl border border-slate-200/80 bg-slate-50 p-3.5">
          <div className="flex items-center gap-2 mb-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white border border-slate-200">
              <Radio className="h-4 w-4 text-slate-600" />
            </div>

            <div className="min-w-0 flex-1">
              <p className="text-[11px] font-bold text-slate-800">
                System Status
              </p>
              <p className="text-[10px] text-slate-400">
                API connectivity
              </p>
            </div>

            <span
              className={cn(
                'h-2 w-2 rounded-full',
                connected ? 'bg-emerald-500' : 'bg-amber-500',
              )}
            />
          </div>

          <div className="flex items-center justify-between border-t border-slate-200/80 pt-2.5">
            <span className="text-[10px] font-medium text-slate-500">
              FastAPI Engine
            </span>
            <span
              className={cn(
                'text-[10px] font-bold',
                connected ? 'text-emerald-600' : 'text-amber-600',
              )}
            >
              {connected ? 'ONLINE' : 'CONNECTING'}
            </span>
          </div>

          {health?.datasets && (
            <div className="mt-3 grid grid-cols-2 gap-2">
              {[
                ['Customers', health.datasets.customers],
                ['Orders', health.datasets.orders],
                ['Reviews', health.datasets.reviews],
                ['Tickets', health.datasets.tickets],
              ].map(([label, value]) => (
                <div
                  key={label}
                  className="rounded-lg bg-white border border-slate-200/70 px-2 py-2"
                >
                  <p className="text-[9px] text-slate-400">{label}</p>
                  <p className="mt-0.5 text-[11px] font-bold text-slate-700">
                    {formatNumber(value)}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        <p className="mt-3 text-center text-[9px] font-medium tracking-wide text-slate-400">
          GOAT AUDIO · ANALYTICS V1.0
        </p>
      </div>
    </div>
  )

  return (
    <>
      <aside className="sticky top-0 hidden h-screen w-[264px] shrink-0 lg:block">
        {navContent}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/40 backdrop-blur-sm"
            onClick={onCloseMobile}
          />
          <div className="relative z-10 h-full w-[280px] max-w-[85vw]">
            {navContent}
          </div>
        </div>
      )}
    </>
  )
}