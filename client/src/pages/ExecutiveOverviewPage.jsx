
import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import {
  Activity,
  ArrowRight,
  Headphones,
  IndianRupee,
  LifeBuoy,
  ShoppingBag,
  Star,
  TrendingUp,
  Users,
} from 'lucide-react'

import { api } from '@/api/client'
import { ChartCard } from '@/components/common/ChartCard'
import { ErrorState } from '@/components/common/ErrorState'
import { KpiCard } from '@/components/common/KpiCard'
import { LoadingState } from '@/components/common/LoadingState'
import { Badge } from '@/components/ui/badge'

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
  SEGMENT_COLORS,
  formatINR,
  formatINRCompact,
  formatNumber,
  formatPercent,
} from '@/utils/formatters'

const SectionHeading = ({ eyebrow, title, description }) => (
  <div className="mb-4">
    <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.16em] text-blue-600">
      {eyebrow}
    </p>
    <h2 className="text-base font-bold tracking-tight text-slate-900">
      {title}
    </h2>
    {description && (
      <p className="mt-1 text-xs text-slate-500">{description}</p>
    )}
  </div>
)

const ExploreLink = ({ to, children }) => (
  <Link
    to={to}
    className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-blue-600 transition hover:bg-blue-50 hover:text-blue-700"
  >
    {children}
    <ArrowRight className="h-3.5 w-3.5" />
  </Link>
)

export function ExecutiveOverviewPage({ filters }) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [refreshTick, setRefreshTick] = useState(0)

  useEffect(() => {
    const controller = new AbortController()

    setLoading(true)
    setError(null)

    Promise.all([
      api.getOverview(filters, { signal: controller.signal }),
      api.getSegments({ city: filters.city }, { signal: controller.signal }),
      api.getCities({ segment: filters.segment }, { signal: controller.signal }),
      api.getProducts(filters, { signal: controller.signal }),
      api.getDrift({ city: filters.city }, { signal: controller.signal }),
    ])
      .then(([overview, segments, cities, products, drift]) => {
        setData({ overview, segments, cities, products, drift })
      })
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

  const { overview, segments, cities, products, drift } = data
  const kpis = overview.kpis
  const anyDrift = drift.statistical_tests.some((t) => t.drift_detected)

  return (
    <div className="space-y-8 pb-8">

      {/* Page introduction */}
      <section className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:p-6">
        <div>
          <div className="mb-2 flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-slate-500">
              Business intelligence
            </span>
          </div>

          <h2 className="text-xl font-bold tracking-tight text-slate-950 sm:text-2xl">
            Executive Overview
          </h2>

          <p className="mt-1.5 max-w-xl text-xs leading-relaxed text-slate-500 sm:text-sm">
            Your goAt Audio business performance, customer activity and
            revenue insights in one place.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 sm:self-center">
          <Activity className="h-4 w-4 text-blue-600" />
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              Analytics status
            </p>
            <p className="text-xs font-bold text-slate-700">
              Dashboard loaded
            </p>
          </div>
        </div>
      </section>

      {/* KPI section */}
      <section>
        <SectionHeading
          eyebrow="Performance snapshot"
          title="Key business metrics"
          description="A high-level view of your customers, revenue, orders and customer experience."
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <KpiCard
            title="Total Customers"
            value={formatNumber(kpis.total_customers)}
            subtitle={`Across ${cities.cities.length} Indian metro cities`}
            icon={Users}
            accent="blue"
            badge={
              <>
                <span className="text-slate-500">K-Means Clusters</span>
                <span className="font-semibold text-blue-700 font-mono-num">
                  {segments.segments.length} Segments
                </span>
              </>
            }
          />

          <KpiCard
            title="Total Revenue"
            value={formatINRCompact(kpis.total_revenue)}
            subtitle={formatINR(kpis.total_revenue)}
            icon={IndianRupee}
            accent="teal"
            badge={
              <>
                <span className="text-slate-500">Units Sold</span>
                <span className="font-semibold text-teal-700 font-mono-num">
                  {formatNumber(kpis.total_units_sold)} units
                </span>
              </>
            }
          />

          <KpiCard
            title="Average Order Value"
            value={formatINR(kpis.average_order_value, 2)}
            subtitle="Mean order basket value"
            icon={TrendingUp}
            accent="indigo"
            badge={
              <>
                <span className="text-slate-500">Avg Review Rating</span>
                <span className="font-semibold text-amber-600 font-mono-num">
                  {kpis.average_rating} / 5.0 ★
                </span>
              </>
            }
          />

          <KpiCard
            title="Total Orders"
            value={formatNumber(kpis.total_orders)}
            subtitle={`${formatNumber(kpis.total_reviews)} verified reviews`}
            icon={ShoppingBag}
            accent="amber"
            badge={
              <>
                <span className="text-slate-500">Open Support Tickets</span>
                <span className="font-semibold text-slate-900 font-mono-num">
                  {formatNumber(kpis.open_tickets)} / {formatNumber(kpis.total_tickets)}
                </span>
              </>
            }
          />
        </div>
      </section>

      {/* Revenue and customer segments */}
      <section>
        <SectionHeading
          eyebrow="Business performance"
          title="Revenue & customer composition"
          description="Track revenue movement over time and understand how your customers are distributed."
        />

        <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
          <ChartCard
            title="Monthly Revenue Trajectory"
            subtitle="Monthly order revenue (INR ₹)"
            className="xl:col-span-2"
          >
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={overview.monthly_trend}
                  margin={{ top: 10, right: 12, left: 6, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="execRevGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#2563EB" stopOpacity={0.22} />
                      <stop offset="95%" stopColor="#2563EB" stopOpacity={0.01} />
                    </linearGradient>
                  </defs>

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
                    width={72}
                  />

                  <Tooltip
                    contentStyle={CHART_TOOLTIP_STYLE}
                    formatter={(value, name) => [
                      name === 'revenue' ? formatINR(value) : formatNumber(value),
                      name === 'revenue' ? 'Revenue' : 'Orders',
                    ]}
                  />

                  <Area
                    type="monotone"
                    dataKey="revenue"
                    stroke="#2563EB"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#execRevGrad)"
                    activeDot={{ r: 5, strokeWidth: 0 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>

          <ChartCard
            title="Customer Segment Distribution"
            subtitle="Customer share by K-Means cluster"
            action={
              <ExploreLink to="/segmentation">
                Explore
              </ExploreLink>
            }
          >
            <div className="h-52 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={segments.segments}
                    dataKey="total_customers"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={80}
                    paddingAngle={3}
                    stroke="#FFFFFF"
                    strokeWidth={3}
                  >
                    {segments.segments.map((entry) => (
                      <Cell
                        key={entry.segment}
                        fill={SEGMENT_COLORS[entry.segment] || '#64748B'}
                      />
                    ))}
                  </Pie>

                  <Tooltip
                    contentStyle={CHART_TOOLTIP_STYLE}
                    formatter={(val, name) => [
                      `${formatNumber(val)} customers`,
                      name,
                    ]}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="mt-2 space-y-3 border-t border-slate-100 pt-3">
              {segments.segments.map((s) => (
                <div
                  key={s.segment}
                  className="flex items-center justify-between gap-3 text-xs"
                >
                  <div className="flex min-w-0 items-center gap-2">
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{
                        backgroundColor: SEGMENT_COLORS[s.segment] || '#64748B',
                      }}
                    />
                    <span className="truncate font-medium text-slate-600">
                      Seg {s.segment}: {s.name}
                    </span>
                  </div>

                  <span className="shrink-0 font-mono-num font-bold text-slate-900">
                    {formatPercent(s.customer_share_pct)}
                  </span>
                </div>
              ))}
            </div>
          </ChartCard>
        </div>
      </section>

      {/* Segment and city revenue */}
      <section>
        <SectionHeading
          eyebrow="Revenue breakdown"
          title="Where revenue comes from"
          description="Compare the contribution of customer segments and individual city markets."
        />

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          <ChartCard
            title="Revenue by Segment"
            subtitle="Order revenue contribution per K-Means segment (INR ₹)"
            action={
              <ExploreLink to="/segmentation">
                Details
              </ExploreLink>
            }
          >
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={segments.segments}
                  margin={{ top: 8, right: 12, left: 6, bottom: 0 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke={CHART_GRID_COLOR}
                    vertical={false}
                  />

                  <XAxis
                    dataKey="segment"
                    tickFormatter={(v) => `Seg ${v}`}
                    tick={{ fill: CHART_AXIS_COLOR, fontSize: 11 }}
                    axisLine={{ stroke: CHART_GRID_COLOR }}
                    tickLine={false}
                  />

                  <YAxis
                    tickFormatter={(v) => formatINRCompact(v)}
                    tick={{ fill: CHART_AXIS_COLOR, fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                    width={70}
                  />

                  <Tooltip
                    contentStyle={CHART_TOOLTIP_STYLE}
                    formatter={(val) => [formatINR(val), 'Segment Revenue']}
                    labelFormatter={(label) => {
                      const seg = segments.segments.find(
                        (s) => s.segment === label
                      )
                      return seg ? `Seg ${label}: ${seg.name}` : `Seg ${label}`
                    }}
                  />

                  <Bar
                    dataKey="total_revenue"
                    radius={[7, 7, 0, 0]}
                    maxBarSize={54}
                  >
                    {segments.segments.map((entry) => (
                      <Cell
                        key={entry.segment}
                        fill={SEGMENT_COLORS[entry.segment] || '#2563EB'}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>

          <ChartCard
            title="City-Wise Revenue Distribution"
            subtitle="Order revenue across Indian metro markets"
            action={
              <ExploreLink to="/customer-analytics">
                City insights
              </ExploreLink>
            }
          >
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={cities.cities}
                  layout="vertical"
                  margin={{ top: 4, right: 18, left: 10, bottom: 0 }}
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
                    dataKey="city"
                    tick={{ fill: '#0F172A', fontSize: 12, fontWeight: 500 }}
                    axisLine={false}
                    tickLine={false}
                    width={84}
                  />

                  <Tooltip
                    contentStyle={CHART_TOOLTIP_STYLE}
                    formatter={(val, name) => [
                      name === 'total_revenue' ? formatINR(val) : formatNumber(val),
                      name === 'total_revenue' ? 'Revenue' : 'Customers',
                    ]}
                  />

                  <Bar
                    dataKey="total_revenue"
                    fill="#2563EB"
                    radius={[0, 7, 7, 0]}
                    barSize={23}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>
        </div>
      </section>

      {/* Products and operations */}
      <section>
        <SectionHeading
          eyebrow="Commerce & operations"
          title="Product performance and business health"
          description="Review your leading products alongside support activity and statistical drift."
        />

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          <ChartCard
            title="Top Product Performance"
            subtitle="Revenue, unit sales and customer ratings"
            className="min-w-0 lg:col-span-2"
            action={
              <ExploreLink to="/products">
                Full catalog
              </ExploreLink>
            }
          >
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Product</TableHead>
                    <TableHead className="text-right">Price</TableHead>
                    <TableHead className="text-right">Units</TableHead>
                    <TableHead className="text-right">Revenue</TableHead>
                    <TableHead className="text-right">Share</TableHead>
                    <TableHead className="text-right">Rating</TableHead>
                  </TableRow>
                </TableHeader>

                <TableBody>
                  {products.products.map((p) => (
                    <TableRow key={p.product_id}>
                      <TableCell className="font-semibold text-slate-900">
                        <div className="flex min-w-[150px] items-center gap-2">
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-50">
                            <Headphones className="h-4 w-4 text-blue-600" />
                          </span>
                          <span>{p.product_name}</span>
                        </div>
                      </TableCell>

                      <TableCell className="text-right font-mono-num text-slate-600">
                        {formatINR(p.unit_price)}
                      </TableCell>

                      <TableCell className="text-right font-mono-num text-slate-600">
                        {formatNumber(p.units_sold)}
                      </TableCell>

                      <TableCell className="text-right font-mono-num font-semibold text-slate-900">
                        {formatINRCompact(p.total_revenue)}
                      </TableCell>

                      <TableCell className="text-right font-mono-num font-semibold text-blue-600">
                        {formatPercent(p.revenue_share_pct)}
                      </TableCell>

                      <TableCell className="text-right font-mono-num text-slate-700">
                        <span className="inline-flex items-center gap-1">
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

          <ChartCard
            title="Operations & Drift Pulse"
            subtitle="Support queue and customer spending patterns"
            action={
              <ExploreLink to="/drift">
                Monitor
              </ExploreLink>
            }
          >
            <div className="space-y-4">

              {/* Drift status */}
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-2 text-xs font-bold text-slate-800">
                    <Activity className="h-4 w-4 text-blue-600" />
                    Statistical Drift
                  </span>

                  <Badge variant={anyDrift ? 'warning' : 'success'}>
                    {anyDrift ? 'Shift Detected' : 'No Drift'}
                  </Badge>
                </div>

                <p className="mt-1 text-[10px] text-slate-500">
                  Spending distribution comparison
                </p>

                <div className="mt-3 grid grid-cols-2 gap-2">
                  {drift.spending_groups.map((g) => (
                    <div
                      key={g.spending_group}
                      className="rounded-lg border border-slate-200 bg-white p-3"
                    >
                      <p className="text-[10px] font-medium text-slate-500">
                        {g.spending_group}
                      </p>

                      <p className="mt-1 font-mono-num text-base font-bold text-slate-900">
                        {formatNumber(g.customer_count)}
                      </p>

                      <p className="mt-0.5 text-[10px] text-slate-500">
                        {formatPercent(g.share_pct)} of customers
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Support status */}
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-2 text-xs font-bold text-slate-800">
                    <LifeBuoy className="h-4 w-4 text-indigo-600" />
                    Support Queue
                  </span>

                  <Link
                    to="/reviews-support"
                    className="text-[11px] font-semibold text-blue-600 hover:underline"
                  >
                    View SLA →
                  </Link>
                </div>

                <div className="mt-3 flex items-end justify-between gap-2">
                  <div>
                    <p className="text-[10px] text-slate-500">
                      Open tickets
                    </p>
                    <p className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
                      {formatNumber(kpis.open_tickets)}
                    </p>
                  </div>

                  <p className="pb-1 text-xs font-medium text-slate-500">
                    of {formatNumber(kpis.total_tickets)} total
                  </p>
                </div>
              </div>

            </div>
          </ChartCard>
        </div>
      </section>

      {/* Footer note */}
      <div className="flex flex-col justify-between gap-2 border-t border-slate-200 pt-4 text-[10px] text-slate-400 sm:flex-row sm:items-center">
        <span>goAt Audio Analytics · Executive Dashboard</span>
        <span>Business intelligence and customer analytics</span>
      </div>

    </div>
  )
}
