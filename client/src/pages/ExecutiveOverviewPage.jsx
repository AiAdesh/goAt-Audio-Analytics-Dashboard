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
  if (error) return <ErrorState message={error} onRetry={() => setRefreshTick((t) => t + 1)} />
  if (!data) return null

  const { overview, segments, cities, products, drift } = data
  const kpis = overview.kpis
  const anyDrift = drift.statistical_tests.some((t) => t.drift_detected)

  return (
    <div className="space-y-6">
      {/* Primary KPI Strip */}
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
              <span className="font-semibold text-[#0F172A] font-mono-num">
                {formatNumber(kpis.open_tickets)} / {formatNumber(kpis.total_tickets)}
              </span>
            </>
          }
        />
      </div>

      {/* Revenue Trajectory + Segment Distribution */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        <ChartCard
          title="Monthly Revenue Trajectory (INR ₹)"
          subtitle="24-month order revenue velocity (Jan 2025 – Dec 2026)"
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
                <CartesianGrid strokeDasharray="3 3" stroke={CHART_GRID_COLOR} />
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
                  strokeWidth={2.2}
                  fillOpacity={1}
                  fill="url(#execRevGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        <ChartCard
          title="Customer Segment Distribution"
          subtitle="K-Means cluster share across customer base"
          action={
            <Link
              to="/segmentation"
              className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700"
            >
              Explore <ArrowRight className="h-3 w-3" />
            </Link>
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
                  innerRadius={52}
                  outerRadius={78}
                  paddingAngle={3}
                  stroke="#FFFFFF"
                  strokeWidth={2}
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
          <div className="mt-2 space-y-1.5">
            {segments.segments.map((s) => (
              <div key={s.segment} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className="h-2.5 w-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: SEGMENT_COLORS[s.segment] }}
                  />
                  <span className="text-slate-700 truncate">
                    Seg {s.segment}: {s.name}
                  </span>
                </div>
                <span className="font-mono-num text-[#0F172A] font-semibold ml-2">
                  {formatPercent(s.customer_share_pct)}
                </span>
              </div>
            ))}
          </div>
        </ChartCard>
      </div>

      {/* Segment Revenue + City Revenue */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <ChartCard
          title="Revenue by Segment (INR ₹)"
          subtitle="Order revenue contribution per K-Means segment"
          action={
            <Link
              to="/segmentation"
              className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700"
            >
              Details <ArrowRight className="h-3 w-3" />
            </Link>
          }
        >
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={segments.segments}
                margin={{ top: 8, right: 12, left: 6, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke={CHART_GRID_COLOR} />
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
                    const seg = segments.segments.find((s) => s.segment === label)
                    return seg ? `Seg ${label}: ${seg.name}` : `Seg ${label}`
                  }}
                />
                <Bar dataKey="total_revenue" radius={[6, 6, 0, 0]} maxBarSize={54}>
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
          subtitle="Order revenue across 5 Indian metro markets"
          action={
            <Link
              to="/customer-analytics"
              className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700"
            >
              City Insights <ArrowRight className="h-3 w-3" />
            </Link>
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
                  radius={[0, 6, 6, 0]}
                  barSize={22}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>
      </div>

      {/* Bottom Summary: Top Products + Operations & Drift */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <ChartCard
          title="Top Product Performance"
          subtitle="Revenue, unit velocity, and customer rating across goAt Audio SKUs"
          className="lg:col-span-2"
          action={
            <Link
              to="/products"
              className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700"
            >
              Full Catalog <ArrowRight className="h-3 w-3" />
            </Link>
          }
        >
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
                  <TableCell className="font-semibold text-[#0F172A] flex items-center gap-2">
                    <Headphones className="h-3.5 w-3.5 text-blue-600 shrink-0" />
                    <span>{p.product_name}</span>
                  </TableCell>
                  <TableCell className="text-right font-mono-num text-slate-600">
                    {formatINR(p.unit_price)}
                  </TableCell>
                  <TableCell className="text-right font-mono-num text-slate-600">
                    {formatNumber(p.units_sold)}
                  </TableCell>
                  <TableCell className="text-right font-mono-num font-semibold text-[#0F172A]">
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
        </ChartCard>

        <ChartCard
          title="Operations & Drift Pulse"
          subtitle="Support queue status and spending drift monitoring"
          action={
            <Link
              to="/drift"
              className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700"
            >
              Drift Monitor <ArrowRight className="h-3 w-3" />
            </Link>
          }
        >
          <div className="space-y-3.5">
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 text-xs font-semibold text-[#0F172A]">
                  <Activity className="h-4 w-4 text-blue-600" />
                  Statistical Drift (2025 vs 2026)
                </span>
                <Badge variant={anyDrift ? 'warning' : 'success'}>
                  {anyDrift ? 'Shift Detected' : 'No Drift'}
                </Badge>
              </div>
              <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
                {drift.spending_groups.map((g) => (
                  <div
                    key={g.spending_group}
                    className="rounded-lg border border-slate-200 bg-white p-2.5"
                  >
                    <p className="text-[10px] font-medium text-slate-500">
                      {g.spending_group}
                    </p>
                    <p className="font-mono-num font-bold text-[#0F172A] mt-0.5">
                      {formatNumber(g.customer_count)}{' '}
                      <span className="text-slate-500 font-normal">
                        ({formatPercent(g.share_pct)})
                      </span>
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 text-xs font-semibold text-[#0F172A]">
                  <LifeBuoy className="h-4 w-4 text-indigo-600" />
                  Support Queue Snapshot
                </span>
                <Link
                  to="/reviews-support"
                  className="text-[11px] font-semibold text-blue-600 hover:underline"
                >
                  View SLA →
                </Link>
              </div>
              <div className="mt-2.5 flex items-baseline justify-between text-xs">
                <span className="text-slate-500">Open / Total Tickets</span>
                <span className="font-mono-num font-bold text-[#0F172A]">
                  {formatNumber(kpis.open_tickets)} / {formatNumber(kpis.total_tickets)}
                </span>
              </div>
            </div>
          </div>
        </ChartCard>
      </div>
    </div>
  )
}
