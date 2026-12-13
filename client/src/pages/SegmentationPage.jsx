
import React, { useEffect, useState } from 'react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
  ZAxis,
} from 'recharts'
import { Layers3, Users, IndianRupee, TrendingUp } from 'lucide-react'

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
  SEGMENT_BADGE_CLASSES,
  SEGMENT_COLORS,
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

function SummaryCard({ icon: Icon, label, value, description }) {
  return (
    <Card className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">{label}</p>
          <p className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
            {value}
          </p>
          <p className="mt-1 text-xs text-slate-400">{description}</p>
        </div>
        <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
          <Icon size={19} />
        </div>
      </div>
    </Card>
  )
}

export function SegmentationPage({ filters }) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [refreshTick, setRefreshTick] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    setLoading(true)
    setError(null)

    Promise.all([
      api.getSegments({ city: filters.city }, { signal: controller.signal }),
      api.getCities({ segment: filters.segment }, { signal: controller.signal }),
    ])
      .then(([segmentsRes, citiesRes]) => {
        setData({ segments: segmentsRes, cities: citiesRes })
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

  const { segments: segPayload, cities: cityPayload } = data

  const citySegmentData = cityPayload.cities.map((c) => ({
    city: c.city,
    'Seg 0': c.segment_counts.seg_0 || 0,
    'Seg 1': c.segment_counts.seg_1 || 0,
    'Seg 2': c.segment_counts.seg_2 || 0,
    'Seg 3': c.segment_counts.seg_3 || 0,
  }))

  const scatterBySeg = [0, 1, 2, 3].map((segId) => ({
    segId,
    name:
      segPayload.segments.find((s) => s.segment === segId)?.name ||
      `Segment ${segId}`,
    points: segPayload.scatter_sample.filter(
      (p) => p.segment === segId
    ),
  }))

  const totalCustomers = segPayload.segments.reduce(
    (sum, seg) => sum + seg.total_customers,
    0
  )

  const totalRevenue = segPayload.segments.reduce(
    (sum, seg) => sum + seg.total_revenue,
    0
  )

  const segmentCount = segPayload.segments.length

  const activeSegment = filters.segment === 'all'
    ? 'All segments'
    : `Segment ${filters.segment}`

  return (
    <div className="space-y-8 pb-8">

      {/* Page introduction */}
      <section className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-7">
        <div className="absolute right-0 top-0 h-40 w-40 rounded-full bg-blue-50/80 blur-3xl" />

        <div className="relative flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
              <Layers3 size={13} />
              Customer intelligence
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Customer Segmentation
            </h1>

            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
              Understand customer personas, compare behavioral patterns,
              and explore how K-Means clusters differ across your customer base.
            </p>
          </div>

          <div className="relative shrink-0 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Current view
            </p>
            <p className="mt-1 text-sm font-semibold text-slate-800">
              {activeSegment}
            </p>
          </div>
        </div>
      </section>

      {/* Summary cards */}
      <section>
        <SectionHeading
          eyebrow="Segmentation overview"
          title="Cluster performance at a glance"
          description="A consolidated view of the customer segments identified by the clustering model."
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <SummaryCard
            icon={Users}
            label="Total Customers"
            value={formatNumber(totalCustomers)}
            description="Across all identified segments"
          />
          <SummaryCard
            icon={IndianRupee}
            label="Total Order Revenue"
            value={formatINRCompact(totalRevenue)}
            description="Combined segment revenue"
          />
          <SummaryCard
            icon={Layers3}
            label="Customer Segments"
            value={segmentCount}
            description="K-Means identified clusters"
          />
          <SummaryCard
            icon={TrendingUp}
            label="Average Revenue / Customer"
            value={formatINRCompact(
              totalCustomers ? totalRevenue / totalCustomers : 0
            )}
            description="Across the customer base"
          />
        </div>
      </section>

      {/* Segment persona cards */}
      <section>
        <SectionHeading
          eyebrow="Customer personas"
          title="Meet your four customer segments"
          description="Explore the characteristics, spending behavior, and contribution of each customer group."
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {segPayload.segments.map((seg) => {
            const isHighlighted =
              filters.segment === 'all' ||
              Number(filters.segment) === seg.segment

            return (
              <Card
                key={seg.segment}
                className={`relative overflow-hidden rounded-2xl border bg-white p-5 shadow-sm transition-all duration-200 ${
                  isHighlighted
                    ? 'border-slate-200 hover:-translate-y-1 hover:shadow-md'
                    : 'border-slate-100 opacity-50'
                }`}
              >
                <div
                  className="absolute left-0 top-0 h-1 w-full"
                  style={{ backgroundColor: SEGMENT_COLORS[seg.segment] }}
                />

                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`rounded-full border px-2.5 py-1 text-[10px] font-bold ${
                      SEGMENT_BADGE_CLASSES[seg.segment] || ''
                    }`}
                  >
                    Segment {seg.segment} · {seg.tag}
                  </span>

                  <span className="text-xs font-bold text-slate-600">
                    {formatPercent(seg.customer_share_pct)}
                  </span>
                </div>

                <h3 className="mt-4 text-base font-bold text-slate-900">
                  {seg.name}
                </h3>

                <p className="mt-2 min-h-[52px] text-xs leading-5 text-slate-500">
                  {seg.description}
                </p>

                <div className="mt-5 grid grid-cols-2 gap-x-3 gap-y-4 border-t border-slate-100 pt-4">
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                      Customers
                    </p>
                    <p className="mt-1 text-sm font-bold text-slate-900">
                      {formatNumber(seg.total_customers)}
                    </p>
                  </div>

                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                      Order Revenue
                    </p>
                    <p className="mt-1 text-sm font-bold text-blue-700">
                      {formatINRCompact(seg.total_revenue)}
                    </p>
                  </div>

                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                      Avg Orders
                    </p>
                    <p className="mt-1 text-sm font-semibold text-slate-800">
                      {seg.average_orders}
                    </p>
                  </div>

                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                      Avg AOV / Age
                    </p>
                    <p className="mt-1 text-sm font-semibold text-slate-800">
                      {formatINR(seg.average_order_value)} · {seg.average_age}y
                    </p>
                  </div>
                </div>
              </Card>
            )
          })}
        </div>
      </section>

      {/* Radar and scatter charts */}
      <section>
        <SectionHeading
          eyebrow="Behavioral analysis"
          title="Understand how segments differ"
          description="Compare cluster characteristics and visualize the relationship between order frequency and revenue."
        />

        <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
          <ChartCard
            title="K-Means Feature Fingerprint"
            subtitle="Normalized cluster strengths across customer behavior metrics (0–100)"
          >
            <div className="h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={segPayload.radar_profile}>
                  <PolarGrid stroke={CHART_GRID_COLOR} />
                  <PolarAngleAxis
                    dataKey="metric"
                    tick={{ fill: '#334155', fontSize: 11, fontWeight: 500 }}
                  />
                  <PolarRadiusAxis
                    angle={90}
                    domain={[0, 100]}
                    tick={{ fill: CHART_AXIS_COLOR, fontSize: 10 }}
                  />

                  <Radar
                    name="Seg 0: Mature Value"
                    dataKey="seg_0"
                    stroke={SEGMENT_COLORS[0]}
                    fill={SEGMENT_COLORS[0]}
                    fillOpacity={0.16}
                  />
                  <Radar
                    name="Seg 1: Light Buyers"
                    dataKey="seg_1"
                    stroke={SEGMENT_COLORS[1]}
                    fill={SEGMENT_COLORS[1]}
                    fillOpacity={0.12}
                  />
                  <Radar
                    name="Seg 2: Loyalists"
                    dataKey="seg_2"
                    stroke={SEGMENT_COLORS[2]}
                    fill={SEGMENT_COLORS[2]}
                    fillOpacity={0.2}
                  />
                  <Radar
                    name="Seg 3: Young Audiophiles"
                    dataKey="seg_3"
                    stroke={SEGMENT_COLORS[3]}
                    fill={SEGMENT_COLORS[3]}
                    fillOpacity={0.16}
                  />

                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                  <Tooltip contentStyle={CHART_TOOLTIP_STYLE} />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>

          <ChartCard
            title="Cluster Separation"
            subtitle="Customer order frequency against order revenue, grouped by segment"
          >
            <div className="h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <ScatterChart
                  margin={{ top: 10, right: 16, bottom: 10, left: 8 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke={CHART_GRID_COLOR}
                  />

                  <XAxis
                    type="number"
                    dataKey="total_orders"
                    name="Total Orders"
                    tick={{ fill: CHART_AXIS_COLOR, fontSize: 11 }}
                    axisLine={{ stroke: CHART_GRID_COLOR }}
                    tickLine={false}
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
                    cursor={{
                      strokeDasharray: '3 3',
                      stroke: '#94A3B8',
                    }}
                    contentStyle={CHART_TOOLTIP_STYLE}
                    formatter={(value, name) => [
                      name === 'Order Revenue' ? formatINR(value) : value,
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
      </section>

      {/* Benchmark table and city chart */}
      <section>
        <SectionHeading
          eyebrow="Segment comparison"
          title="Compare performance across customer groups"
          description="Review key behavioral indicators and the geographic distribution of your segments."
        />

        <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
          <ChartCard
            title="Segment Behavioral Benchmark"
            subtitle="Comparison of customer volume, order activity, average order value, and revenue share"
          >
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Segment</TableHead>
                    <TableHead className="text-right">Customers</TableHead>
                    <TableHead className="text-right">Avg Age</TableHead>
                    <TableHead className="text-right">Avg Orders</TableHead>
                    <TableHead className="text-right">Avg AOV</TableHead>
                    <TableHead className="text-right">Rev Share</TableHead>
                  </TableRow>
                </TableHeader>

                <TableBody>
                  {segPayload.segments.map((s) => (
                    <TableRow key={s.segment}>
                      <TableCell>
                        <div className="flex items-center gap-2 whitespace-nowrap">
                          <span
                            className="h-2.5 w-2.5 shrink-0 rounded-full"
                            style={{
                              backgroundColor: SEGMENT_COLORS[s.segment],
                            }}
                          />
                          <span className="font-semibold text-slate-800">
                            Seg {s.segment}: {s.name}
                          </span>
                        </div>
                      </TableCell>

                      <TableCell className="text-right font-medium tabular-nums">
                        {formatNumber(s.total_customers)}
                      </TableCell>

                      <TableCell className="text-right tabular-nums">
                        {s.average_age}y
                      </TableCell>

                      <TableCell className="text-right tabular-nums">
                        {s.average_orders}
                      </TableCell>

                      <TableCell className="text-right tabular-nums">
                        {formatINR(s.average_order_value)}
                      </TableCell>

                      <TableCell className="text-right font-semibold text-blue-700 tabular-nums">
                        {formatPercent(s.revenue_share_pct)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </ChartCard>

          <ChartCard
            title="City-Wise Segment Composition"
            subtitle="Customer distribution across the five metro cities, split by K-Means segment"
          >
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={citySegmentData}
                  margin={{ top: 8, right: 12, left: 0, bottom: 0 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke={CHART_GRID_COLOR}
                    vertical={false}
                  />

                  <XAxis
                    dataKey="city"
                    tick={{ fill: '#334155', fontSize: 11, fontWeight: 500 }}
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
                    dataKey="Seg 0"
                    stackId="a"
                    fill={SEGMENT_COLORS[0]}
                  />
                  <Bar
                    dataKey="Seg 1"
                    stackId="a"
                    fill={SEGMENT_COLORS[1]}
                  />
                  <Bar
                    dataKey="Seg 2"
                    stackId="a"
                    fill={SEGMENT_COLORS[2]}
                  />
                  <Bar
                    dataKey="Seg 3"
                    stackId="a"
                    fill={SEGMENT_COLORS[3]}
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>
        </div>
      </section>

      <div className="border-t border-slate-200 pt-4">
        <p className="text-xs text-slate-400">
          Customer segmentation · K-Means clustering · goAt Audio Analytics
        </p>
      </div>
    </div>
  )
}
