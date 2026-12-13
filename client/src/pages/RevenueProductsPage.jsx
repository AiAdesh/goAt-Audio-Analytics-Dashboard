
import React, { useEffect, useState } from 'react'
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import {
  Award,
  Headphones,
  PackageCheck,
  Star,
  TrendingUp,
  IndianRupee,
} from 'lucide-react'

import { api } from '@/api/client'
import { ChartCard } from '@/components/common/ChartCard'
import { ErrorState } from '@/components/common/ErrorState'
import { LoadingState } from '@/components/common/LoadingState'
import { Card } from '@/components/ui/card'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  CHART_AXIS_COLOR,
  CHART_GRID_COLOR,
  CHART_TOOLTIP_STYLE,
  ENTERPRISE_CHART_COLORS,
  formatINR,
  formatINRCompact,
  formatNumber,
  formatPercent,
} from '@/utils/formatters'

function SectionHeading({ eyebrow, title, description }) {
  return (
    <div className="mb-4">
      <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-blue-600">
        {eyebrow}
      </p>
      <h2 className="mt-1 text-lg font-bold tracking-tight text-slate-900">
        {title}
      </h2>
      {description && (
        <p className="mt-1 text-sm text-slate-500">{description}</p>
      )}
    </div>
  )
}

function SummaryCard({ icon: Icon, label, value, description, accent = 'blue' }) {
  const accents = {
    blue: 'bg-blue-50 text-blue-600',
    teal: 'bg-teal-50 text-teal-600',
    indigo: 'bg-indigo-50 text-indigo-600',
    amber: 'bg-amber-50 text-amber-600',
  }

  return (
    <Card className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-medium text-slate-500">{label}</p>
          <p className="mt-2 break-words text-2xl font-bold tracking-tight text-slate-900">
            {value}
          </p>
          <p className="mt-1 text-xs text-slate-400">{description}</p>
        </div>
        <div className={`shrink-0 rounded-xl p-3 ${accents[accent]}`}>
          <Icon size={19} />
        </div>
      </div>
    </Card>
  )
}

export function RevenueProductsPage({ filters }) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [refreshTick, setRefreshTick] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    setLoading(true)
    setError(null)

    api
      .getProducts(filters, { signal: controller.signal })
      .then(setData)
      .catch((err) => {
        if (err.name !== 'AbortError') setError(err.message)
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })

    return () => controller.abort()
  }, [filters.city, filters.segment, refreshTick])

  if (loading) return <LoadingState cards={4} />

  if (error) {
    return (
      <ErrorState
        message={error}
        onRetry={() => setRefreshTick((t) => t + 1)}
      />
    )
  }

  if (!data) return null

  const products = data.products || []
  const topProduct = products[0]

  const totalRevenue = products.reduce(
    (sum, p) => sum + p.total_revenue,
    0
  )

  const totalUnits = products.reduce(
    (sum, p) => sum + p.units_sold,
    0
  )

  const totalOrders = products.reduce(
    (sum, p) => sum + p.total_orders,
    0
  )

  const weightedRatingNumerator = products.reduce(
    (sum, p) => sum + p.average_rating * p.review_count,
    0
  )

  const totalReviews = products.reduce(
    (sum, p) => sum + p.review_count,
    0
  )

  const catalogRating =
    totalReviews > 0
      ? (weightedRatingNumerator / totalReviews).toFixed(2)
      : '0.00'

  return (
    <div className="space-y-8 pb-8">

      {/* Page introduction */}
      <section className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-7">
        <div className="absolute right-0 top-0 h-40 w-40 rounded-full bg-blue-50/80 blur-3xl" />

        <div className="relative flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
              <Headphones size={13} />
              Commercial intelligence
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Revenue & Product Analytics
            </h1>

            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
              Track product revenue, monitor sales performance, compare
              demand across SKUs, and understand customer ratings across
              the goAt Audio catalog.
            </p>
          </div>

          <div className="relative shrink-0 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Product catalog
            </p>
            <p className="mt-1 text-sm font-semibold text-slate-800">
              {products.length} product lines
            </p>
          </div>
        </div>
      </section>

      {/* KPI summary */}
      <section>
        <SectionHeading
          eyebrow="Business overview"
          title="Catalog performance at a glance"
          description="Key revenue, demand, and customer feedback indicators across your product portfolio."
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <SummaryCard
            icon={IndianRupee}
            label="Catalog Revenue"
            value={formatINRCompact(totalRevenue)}
            description={`Across ${products.length} audio product lines`}
            accent="blue"
          />

          <SummaryCard
            icon={Award}
            label="Top Revenue SKU"
            value={topProduct ? topProduct.product_name : '—'}
            description={
              topProduct
                ? `${formatINRCompact(topProduct.total_revenue)} · ${formatPercent(topProduct.revenue_share_pct)} of revenue`
                : 'No product data available'
            }
            accent="teal"
          />

          <SummaryCard
            icon={PackageCheck}
            label="Total Units Sold"
            value={formatNumber(totalUnits)}
            description={`${formatNumber(totalOrders)} total orders`}
            accent="indigo"
          />

          <SummaryCard
            icon={Star}
            label="Weighted Catalog Rating"
            value={`${catalogRating} / 5.0`}
            description={`${formatNumber(totalReviews)} SKU reviews`}
            accent="amber"
          />
        </div>
      </section>

      {/* Revenue charts */}
      <section>
        <SectionHeading
          eyebrow="Revenue intelligence"
          title="Understand product revenue"
          description="Identify the strongest revenue contributors and examine monthly product-level trends."
        />

        <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
          <ChartCard
            title="Revenue by Product Line"
            subtitle="Total realized order revenue across the goAt Audio catalog (INR)"
          >
            <div className="h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={products}
                  layout="vertical"
                  margin={{ top: 6, right: 20, left: 16, bottom: 0 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke={CHART_GRID_COLOR}
                    horizontal={false}
                  />

                  <XAxis
                    type="number"
                    tickFormatter={(v) => formatINRCompact(v)}
                    tick={{ fill: CHART_AXIS_COLOR, fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />

                  <YAxis
                    type="category"
                    dataKey="product_name"
                    tick={{ fill: '#334155', fontSize: 11, fontWeight: 500 }}
                    axisLine={false}
                    tickLine={false}
                    width={136}
                  />

                  <Tooltip
                    contentStyle={CHART_TOOLTIP_STYLE}
                    formatter={(val) => [formatINR(val), 'Revenue']}
                  />

                  <Bar
                    dataKey="total_revenue"
                    radius={[0, 6, 6, 0]}
                    barSize={22}
                  >
                    {products.map((entry, idx) => (
                      <Cell
                        key={entry.product_id}
                        fill={
                          ENTERPRISE_CHART_COLORS[
                            idx % ENTERPRISE_CHART_COLORS.length
                          ]
                        }
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>

          <ChartCard
            title="Monthly Revenue Mix by Product"
            subtitle="24-month product contribution trajectory"
          >
            <div className="h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={data.monthly_product_revenue}
                  margin={{ top: 10, right: 12, left: 4, bottom: 0 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke={CHART_GRID_COLOR}
                    vertical={false}
                  />

                  <XAxis
                    dataKey="month"
                    tick={{ fill: CHART_AXIS_COLOR, fontSize: 11 }}
                    tickLine={false}
                    axisLine={{ stroke: CHART_GRID_COLOR }}
                    minTickGap={24}
                  />

                  <YAxis
                    tickFormatter={(v) => formatINRCompact(v)}
                    tick={{ fill: CHART_AXIS_COLOR, fontSize: 11 }}
                    tickLine={false}
                    axisLine={false}
                    width={68}
                  />

                  <Tooltip
                    contentStyle={CHART_TOOLTIP_STYLE}
                    formatter={(v, name) => [formatINR(v), name]}
                  />

                  <Legend wrapperStyle={{ fontSize: '11px' }} />

                  {products.map((p, idx) => {
                    const color =
                      ENTERPRISE_CHART_COLORS[
                        idx % ENTERPRISE_CHART_COLORS.length
                      ]

                    return (
                      <Area
                        key={p.product_id}
                        type="monotone"
                        dataKey={p.product_name}
                        stackId="1"
                        stroke={color}
                        fill={color}
                        fillOpacity={0.28}
                      />
                    )
                  })}
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>
        </div>
      </section>

      {/* Demand and product ledger */}
      <section>
        <SectionHeading
          eyebrow="Product performance"
          title="Sales volume and SKU breakdown"
          description="Compare order demand with units sold, then inspect individual product-level metrics."
        />

        <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
          <ChartCard
            title="Order & Unit Demand by SKU"
            subtitle="Order count compared with total units sold"
          >
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={products}
                  margin={{ top: 8, right: 12, left: 0, bottom: 10 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke={CHART_GRID_COLOR}
                    vertical={false}
                  />

                  <XAxis
                    dataKey="product_name"
                    tick={{ fill: CHART_AXIS_COLOR, fontSize: 10 }}
                    tickFormatter={(v) => v.split(' ')[0]}
                    axisLine={{ stroke: CHART_GRID_COLOR }}
                    tickLine={false}
                  />

                  <YAxis
                    tick={{ fill: CHART_AXIS_COLOR, fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />

                  <Tooltip contentStyle={CHART_TOOLTIP_STYLE} />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />

                  <Bar
                    dataKey="total_orders"
                    name="Orders"
                    fill="#2563EB"
                    radius={[4, 4, 0, 0]}
                  />

                  <Bar
                    dataKey="units_sold"
                    name="Units Sold"
                    fill="#0D9488"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>

          <div className="xl:col-span-2">
            <ChartCard
              title="SKU Performance Ledger"
              subtitle="Pricing, sales volume, revenue contribution, and average review ratings"
            >
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>SKU ID</TableHead>
                      <TableHead>Product Name</TableHead>
                      <TableHead className="text-right">Unit Price</TableHead>
                      <TableHead className="text-right">Orders</TableHead>
                      <TableHead className="text-right">Units</TableHead>
                      <TableHead className="text-right">Revenue</TableHead>
                      <TableHead className="text-right">Share</TableHead>
                      <TableHead className="text-right">Rating</TableHead>
                    </TableRow>
                  </TableHeader>

                  <TableBody>
                    {products.map((p) => (
                      <TableRow key={p.product_id}>
                        <TableCell className="whitespace-nowrap font-mono text-xs text-slate-500">
                          {p.product_id}
                        </TableCell>

                        <TableCell className="whitespace-nowrap font-semibold text-slate-900">
                          {p.product_name}
                        </TableCell>

                        <TableCell className="text-right tabular-nums">
                          {formatINR(p.unit_price)}
                        </TableCell>

                        <TableCell className="text-right tabular-nums">
                          {formatNumber(p.total_orders)}
                        </TableCell>

                        <TableCell className="text-right tabular-nums">
                          {formatNumber(p.units_sold)}
                        </TableCell>

                        <TableCell className="text-right font-semibold text-blue-700 tabular-nums">
                          {formatINRCompact(p.total_revenue)}
                        </TableCell>

                        <TableCell className="text-right tabular-nums">
                          {formatPercent(p.revenue_share_pct)}
                        </TableCell>

                        <TableCell className="text-right">
                          <span className="inline-flex items-center justify-end gap-1 font-semibold text-slate-800">
                            <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                            {p.average_rating}
                          </span>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </ChartCard>
          </div>
        </div>
      </section>

      <div className="border-t border-slate-200 pt-4">
        <p className="text-xs text-slate-400">
          Revenue & product analytics · goAt Audio Analytics
        </p>
      </div>
    </div>
  )
}
