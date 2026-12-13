import React, { useEffect, useState } from 'react'
import { LifeBuoy, MapPin, Package, Star, User } from 'lucide-react'
import { api } from '@/api/client'
import { Badge } from '@/components/ui/badge'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import {
  SEGMENT_BADGE_CLASSES,
  formatINR,
  formatNumber,
} from '@/utils/formatters'

export function CustomerDrawer({ customerId, onClose }) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!customerId) return
    const controller = new AbortController()
    setLoading(true)
    setError(null)

    api
      .getCustomerDetail(customerId, { signal: controller.signal })
      .then((res) => setData(res))
      .catch((err) => {
        if (err.name !== 'AbortError') setError(err.message)
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })

    return () => controller.abort()
  }, [customerId])

  return (
    <Sheet open={Boolean(customerId)} onOpenChange={(open) => !open && onClose?.()}>
      <SheetContent side="right">
        <SheetHeader className="border-b border-slate-200 pb-4 pr-8">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 border border-blue-200 text-blue-600">
              <User className="h-5 w-5" />
            </div>
            <div>
              <SheetTitle className="font-mono-num">
                Customer #{customerId}
              </SheetTitle>
              <SheetDescription>
                {data?.profile ? (
                  <span className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3 w-3 text-blue-600" />
                      {data.profile.city}
                    </span>
                    <span>· Age {data.profile.age}</span>
                    <span
                      className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${
                        SEGMENT_BADGE_CLASSES[data.profile.segment] || ''
                      }`}
                    >
                      Seg {data.profile.segment}: {data.profile.segment_name}
                    </span>
                  </span>
                ) : (
                  '360° customer orders, reviews, and support history'
                )}
              </SheetDescription>
            </div>
          </div>
        </SheetHeader>

        {loading && (
          <div className="py-12 text-center text-sm text-slate-500">
            Loading customer 360° telemetry...
          </div>
        )}

        {error && (
          <div className="mt-6 rounded-lg border border-rose-200 bg-rose-50 p-4 text-xs text-rose-700">
            {error}
          </div>
        )}

        {data && !loading && (
          <div className="mt-5 space-y-6">
            {/* Financial summary */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                  Order Revenue
                </p>
                <p className="mt-1 text-sm font-bold text-blue-700 font-mono-num">
                  {formatINR(data.profile.total_revenue)}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                  Orders
                </p>
                <p className="mt-1 text-sm font-bold text-[#0F172A] font-mono-num">
                  {formatNumber(data.profile.total_orders)}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                  Avg Order Value
                </p>
                <p className="mt-1 text-sm font-bold text-teal-700 font-mono-num">
                  {formatINR(data.profile.average_order_value)}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                  Spend Tier
                </p>
                <p className="mt-1 text-xs font-semibold text-slate-800">
                  {data.profile.spending_group}
                </p>
              </div>
            </div>

            {/* Orders */}
            <div>
              <h3 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-600 mb-2.5">
                <Package className="h-3.5 w-3.5 text-blue-600" />
                Orders ({data.orders.length})
              </h3>
              {data.orders.length === 0 ? (
                <p className="text-xs text-slate-400">No orders recorded.</p>
              ) : (
                <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                  {data.orders.map((o) => (
                    <div
                      key={o.order_id}
                      className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50/60 px-3.5 py-2.5 text-xs"
                    >
                      <div>
                        <p className="font-semibold text-slate-800">{o.product_name}</p>
                        <p className="text-[11px] text-slate-500 font-mono-num">
                          Order #{o.order_id} · {o.order_date} · Qty {o.quantity}
                        </p>
                      </div>
                      <span className="font-semibold text-blue-700 font-mono-num">
                        {formatINR(o.total_amount)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Reviews */}
            <div>
              <h3 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-600 mb-2.5">
                <Star className="h-3.5 w-3.5 text-amber-500" />
                Reviews ({data.reviews.length})
              </h3>
              {data.reviews.length === 0 ? (
                <p className="text-xs text-slate-400">No product reviews submitted.</p>
              ) : (
                <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                  {data.reviews.map((r) => (
                    <div
                      key={r.review_id}
                      className="rounded-lg border border-slate-200 bg-slate-50/60 px-3.5 py-2.5 text-xs"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-slate-800">{r.product_name}</span>
                        <span className="font-mono-num text-amber-500 font-semibold">
                          {'★'.repeat(r.rating)}
                          <span className="text-slate-300">{'★'.repeat(5 - r.rating)}</span>
                        </span>
                      </div>
                      <p className="mt-1 text-slate-600">{r.review_text}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Support Tickets */}
            <div>
              <h3 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-600 mb-2.5">
                <LifeBuoy className="h-3.5 w-3.5 text-indigo-600" />
                Support Tickets ({data.tickets.length})
              </h3>
              {data.tickets.length === 0 ? (
                <p className="text-xs text-slate-400">No support tickets logged.</p>
              ) : (
                <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                  {data.tickets.map((t) => (
                    <div
                      key={t.ticket_id}
                      className="rounded-lg border border-slate-200 bg-slate-50/60 px-3.5 py-2.5 text-xs"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-slate-800">{t.issue_type}</span>
                        <Badge
                          variant={
                            t.status === 'Resolved'
                              ? 'success'
                              : t.status === 'In Progress'
                                ? 'default'
                                : 'warning'
                          }
                        >
                          {t.status} · {t.resolution_hours}h
                        </Badge>
                      </div>
                      <p className="mt-1 text-slate-600">{t.message}</p>
                      <p className="mt-1 text-[10px] text-slate-400 font-mono-num">
                        Ticket #{t.ticket_id} · {t.created_at}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </SheetContent>
    </Sheet>
  )
}
