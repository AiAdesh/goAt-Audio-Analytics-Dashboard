import React, { useEffect, useState } from 'react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
  ZAxis,
} from 'recharts'
import { IndianRupee, MapPin, ShoppingBag, Users } from 'lucide-react'
import { api } from '@/api/client'
import { ChartCard } from '@/components/common/ChartCard'
import { ErrorState } from '@/components/common/ErrorState'
import { KpiCard } from '@/components/common/KpiCard'
import { LoadingState } from '@/components/common/LoadingState'
import { CustomerDrawer } from '@/components/customers/CustomerDrawer'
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
  SEGMENT_BADGE_CLASSES,
  SEGMENT_COLORS,
  formatINR,
  formatINRCompact,
  formatNumber,
  formatPercent,
} from '@/utils/formatters'

export function CustomerAnalyticsPage({ filters }) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [refreshTick, setRefreshTick] = useState(0)
  const [selectedCustomerId, setSelectedCustomerId] = useState(null)

  useEffect(() => {
    const controller = new AbortController()
    setLoading(true)
    setError(null)

    Promise.all([
      api.getOverview(filters, { signal: controller.signal }),
      api.getCities({ segment: filters.segment }, { signal: controller.signal }),
      api.getSegments({ city: filters.city }, { signal: controller.signal }),
      api.getDrift({ city: filters.city }, { signal: controller.signal }),
      api.getCustomers(
        {
          page: 1,
          page_size: 8,
          city: filters.city,
          segment: filters.segment,
          sort_by: 'total_revenue',
          sort_dir: 'desc',
        },
        { signal: controller.signal },
      ),
    ])
      .then(([overview, cities, segments, drift, topCustomers]) => {
        setData({ overview, cities, segments, drift, topCustomers })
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

  const { overview, cities, segments, drift, topCustomers } = data
  const kpis = overview.kpis

  const avgRevenuePerCustomer =
    kpis.total_customers > 0 ? kpis.total_revenue / kpis.total_customers : 0
  const avgOrdersPerCustomer =
    kpis.total_customers > 0 ? kpis.total_orders / kpis.total_customers : 0

  const topCity = cities.cities[0]

  const scatterBySeg = [0, 1, 2, 3]
    .filter((id) => filters.segment === 'all' || Number(filters.segment) === id)
    .map((segId) => ({
      segId,
      name:
        segments.segments.find((s) => s.segment === segId)?.name ||
        `Segment ${segId}`,
      points: segments.scatter_sample.filter((p) => p.segment === segId),
    }))

  return (
    <div className="space-y-6">
      {/* KPI Row */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          title="Active Customers"
          value={formatNumber(kpis.total_customers)}
          subtitle={`Across ${cities.cities.length} tracked metro markets`}
          icon={Users}
          accent="blue"
        />
        <KpiCard
          title="Avg Revenue / Customer"
          value={formatINR(avgRevenuePerCustomer)}
          subtitle={`Total realized: ${formatINRCompact(kpis.total_revenue)}`}
          icon={IndianRupee}
          accent="teal"
        />
        <KpiCard
          title="Avg Orders / Customer"
          value={avgOrdersPerCustomer.toFixed(2)}
          subtitle={`Mean basket: ${formatINR(kpis.average_order_value)}`}
          icon={ShoppingBag}
          accent="indigo"
        />
        <KpiCard
          title="Leading Metro Market"
          value={topCity ? topCity.city : '—'}
          subtitle={
            topCity
              ? `${formatNumber(topCity.customers)} customers (${formatPercent(topCity.customer_share_pct)})`
              : ''
          }
          icon={MapPin}
          accent="amber"
        />
      </div>

      {/* City Footprint + Age vs Spend Scatter */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <ChartCard
          title="Customers & Revenue by City"
          subtitle="Customer headcount and segment mix across Indian metro regions"
        >
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={cities.cities.map((c) => ({
                  city: c.city,
                  'Seg 0': c.segment_counts.seg_0 || 0,
                  'Seg 1': c.segment_counts.seg_1 || 0,
                  'Seg 2': c.segment_counts.seg_2 || 0,
                  'Seg 3': c.segment_counts.seg_3 || 0,
                }))}
                margin={{ top: 8, right: 12, left: 0, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke={CHART_GRID_COLOR} />
                <XAxis
                  dataKey="city"
                  tick={{ fill: '#0F172A', fontSize: 11, fontWeight: 500 }}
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
                <Bar dataKey="Seg 0" stackId="city" fill={SEGMENT_COLORS[0]} />
                <Bar dataKey="Seg 1" stackId="city" fill={SEGMENT_COLORS[1]} />
                <Bar dataKey="Seg 2" stackId="city" fill={SEGMENT_COLORS[2]} />
                <Bar
                  dataKey="Seg 3"
                  stackId="city"
                  fill={SEGMENT_COLORS[3]}
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        <ChartCard
          title="Demographics: Age vs Order Revenue"
          subtitle="Stratified sample illustrating spending intensity across customer ages"
        >
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart margin={{ top: 10, right: 16, bottom: 10, left: 8 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={CHART_GRID_COLOR} />
                <XAxis
                  type="number"
                  dataKey="age"
                  name="Customer Age"
                  domain={['dataMin - 2', 'dataMax + 2']}
                  tick={{ fill: CHART_AXIS_COLOR, fontSize: 11 }}
                  axisLine={{ stroke: CHART_GRID_COLOR }}
                  tickLine={false}
                  unit="y"
                />
                <YAxis
                  type="number"
                  dataKey="total_revenue"
                  name="Order Revenue"
                  tickFormatter={(v) => formatINRCompact(v)}
                  tick={{ fill: CHART_AXIS_COLOR, fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  width={68}
                />
                <ZAxis range={[36, 36]} />
                <Tooltip
                  cursor={{ strokeDasharray: '3 3', stroke: '#94A3B8' }}
                  contentStyle={CHART_TOOLTIP_STYLE}
                  formatter={(value, name) => [
                    name === 'Order Revenue' ? formatINR(value) : `${value} yrs`,
                    name,
                  ]}
                />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                {scatterBySeg.map((s) => (
                  <Scatter
                    key={s.segId}
                    name={`Seg ${s.segId}: ${s.name}`}
                    data={s.points}
                    fill={SEGMENT_COLORS[s.segId]}
                    fillOpacity={0.78}
                  />
                ))}
              </ScatterChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>
      </div>

      {/* Spending Brackets + City Benchmark Table */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <ChartCard
          title="Customer Spend Bracket Distribution"
          subtitle="Population spread across total_spent tiers by K-Means segment"
        >
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={drift.spending_histogram}
                margin={{ top: 8, right: 12, left: 0, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke={CHART_GRID_COLOR} />
                <XAxis
                  dataKey="bucket"
                  tick={{ fill: '#0F172A', fontSize: 11 }}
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
                <Bar dataKey="segment_0" name="Seg 0" stackId="sp" fill={SEGMENT_COLORS[0]} />
                <Bar dataKey="segment_1" name="Seg 1" stackId="sp" fill={SEGMENT_COLORS[1]} />
                <Bar dataKey="segment_2" name="Seg 2" stackId="sp" fill={SEGMENT_COLORS[2]} />
                <Bar
                  dataKey="segment_3"
                  name="Seg 3"
                  stackId="sp"
                  fill={SEGMENT_COLORS[3]}
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        <ChartCard
          title="City Performance Leaderboard"
          subtitle="Regional comparison across volume, revenue, AOV, rating, and open tickets"
        >
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>City</TableHead>
                <TableHead className="text-right">Customers</TableHead>
                <TableHead className="text-right">Orders</TableHead>
                <TableHead className="text-right">Revenue</TableHead>
                <TableHead className="text-right">AOV</TableHead>
                <TableHead className="text-right">Rating</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {cities.cities.map((c) => (
                <TableRow key={c.city}>
                  <TableCell className="font-semibold text-[#0F172A]">{c.city}</TableCell>
                  <TableCell className="text-right font-mono-num">
                    {formatNumber(c.customers)}{' '}
                    <span className="text-slate-400">
                      ({formatPercent(c.customer_share_pct)})
                    </span>
                  </TableCell>
                  <TableCell className="text-right font-mono-num">
                    {formatNumber(c.total_orders)}
                  </TableCell>
                  <TableCell className="text-right font-mono-num font-semibold text-blue-700">
                    {formatINRCompact(c.total_revenue)}
                  </TableCell>
                  <TableCell className="text-right font-mono-num">
                    {formatINR(c.average_order_value)}
                  </TableCell>
                  <TableCell className="text-right font-mono-num">
                    {c.average_rating} ★
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </ChartCard>
      </div>

      {/* Top High-Value Customers */}
      <ChartCard
        title="Top Customers by Order Revenue"
        subtitle="Highest lifetime order revenue customers in active scope (click any row for 360° profile)"
      >
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Customer</TableHead>
              <TableHead>City</TableHead>
              <TableHead className="text-right">Age</TableHead>
              <TableHead>Segment</TableHead>
              <TableHead>Spend Tier</TableHead>
              <TableHead className="text-right">Orders</TableHead>
              <TableHead className="text-right">Revenue</TableHead>
              <TableHead className="text-right">AOV</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {topCustomers.items.map((c) => (
              <TableRow
                key={c.customer_id}
                onClick={() => setSelectedCustomerId(c.customer_id)}
                className="cursor-pointer"
              >
                <TableCell className="font-mono-num font-semibold text-blue-600">
                  #{c.customer_id}
                </TableCell>
                <TableCell className="font-medium text-[#0F172A]">{c.city}</TableCell>
                <TableCell className="text-right font-mono-num">{c.age}</TableCell>
                <TableCell>
                  <span
                    className={`inline-block rounded-full border px-2 py-0.5 text-[10px] font-semibold ${
                      SEGMENT_BADGE_CLASSES[c.segment] || ''
                    }`}
                  >
                    Seg {c.segment}: {c.segment_name}
                  </span>
                </TableCell>
                <TableCell>
                  <Badge variant={c.spending_group === 'High Spending' ? 'default' : 'secondary'}>
                    {c.spending_group}
                  </Badge>
                </TableCell>
                <TableCell className="text-right font-mono-num">
                  {formatNumber(c.total_orders)}
                </TableCell>
                <TableCell className="text-right font-mono-num font-semibold text-[#0F172A]">
                  {formatINR(c.total_revenue)}
                </TableCell>
                <TableCell className="text-right font-mono-num">
                  {formatINR(c.average_order_value)}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </ChartCard>

      <CustomerDrawer
        customerId={selectedCustomerId}
        onClose={() => setSelectedCustomerId(null)}
      />
    </div>
  )
}
