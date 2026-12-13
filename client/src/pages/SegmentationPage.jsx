import React, { useEffect, useState } from 'react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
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
  if (error) return <ErrorState message={error} onRetry={() => setRefreshTick((t) => t + 1)} />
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
    points: segPayload.scatter_sample.filter((p) => p.segment === segId),
  }))

  return (
    <div className="space-y-6">
      {/* 4 K-Means Persona Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {segPayload.segments.map((seg) => {
          const isHighlighted =
            filters.segment === 'all' || Number(filters.segment) === seg.segment
          return (
            <Card
              key={seg.segment}
              className={`p-5 flex flex-col justify-between transition-all ${
                isHighlighted
                  ? 'hover:border-slate-300 hover:shadow-sm'
                  : 'opacity-55'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${
                      SEGMENT_BADGE_CLASSES[seg.segment] || ''
                    }`}
                  >
                    Segment {seg.segment} · {seg.tag}
                  </span>
                  <span className="text-xs font-mono-num font-semibold text-slate-600">
                    {formatPercent(seg.customer_share_pct)}
                  </span>
                </div>
                <h3 className="mt-3 text-base font-bold text-[#0F172A]">{seg.name}</h3>
                <p className="mt-1 text-xs text-slate-500 leading-relaxed">
                  {seg.description}
                </p>
              </div>

              <div className="mt-4 pt-3.5 border-t border-slate-100 grid grid-cols-2 gap-3 text-xs">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                    Customers
                  </p>
                  <p className="mt-0.5 font-mono-num font-bold text-[#0F172A]">
                    {formatNumber(seg.total_customers)}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                    Order Revenue
                  </p>
                  <p className="mt-0.5 font-mono-num font-bold text-blue-700">
                    {formatINRCompact(seg.total_revenue)}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                    Avg Orders
                  </p>
                  <p className="mt-0.5 font-mono-num font-semibold text-teal-700">
                    {seg.average_orders}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                    Avg AOV / Age
                  </p>
                  <p className="mt-0.5 font-mono-num font-semibold text-slate-700">
                    {formatINR(seg.average_order_value)} · {seg.average_age}y
                  </p>
                </div>
              </div>
            </Card>
          )
        })}
      </div>

      {/* Radar Fingerprint + Cluster Scatter */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <ChartCard
          title="K-Means Feature Fingerprint (Normalized 0–100)"
          subtitle="Relative cluster strengths across orders, AOV, units, age, and revenue"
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
          title="Cluster Separation: Orders vs Revenue"
          subtitle="Stratified sample (up to 75 customers/segment) showing K-Means boundaries"
        >
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart margin={{ top: 10, right: 16, bottom: 10, left: 8 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={CHART_GRID_COLOR} />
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
                  cursor={{ strokeDasharray: '3 3', stroke: '#94A3B8' }}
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

      {/* Segment Comparison Table + City Composition */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <ChartCard
          title="Segment Behavioral Benchmark Table"
          subtitle="Pre-computed K-Means cluster averages and revenue share"
        >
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
                    <div className="flex items-center gap-2">
                      <span
                        className="h-2.5 w-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: SEGMENT_COLORS[s.segment] }}
                      />
                      <span className="font-semibold text-[#0F172A]">
                        Seg {s.segment}: {s.name}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell className="text-right font-mono-num">
                    {formatNumber(s.total_customers)}
                  </TableCell>
                  <TableCell className="text-right font-mono-num">
                    {s.average_age}y
                  </TableCell>
                  <TableCell className="text-right font-mono-num">
                    {s.average_orders}
                  </TableCell>
                  <TableCell className="text-right font-mono-num">
                    {formatINR(s.average_order_value)}
                  </TableCell>
                  <TableCell className="text-right font-mono-num font-semibold text-blue-700">
                    {formatPercent(s.revenue_share_pct)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </ChartCard>

        <ChartCard
          title="City-Wise Customer Segment Composition"
          subtitle="Stacked customer segment distribution across the 5 metro cities"
        >
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={citySegmentData}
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
                <Bar dataKey="Seg 0" stackId="a" fill={SEGMENT_COLORS[0]} />
                <Bar dataKey="Seg 1" stackId="a" fill={SEGMENT_COLORS[1]} />
                <Bar dataKey="Seg 2" stackId="a" fill={SEGMENT_COLORS[2]} />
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
    </div>
  )
}
