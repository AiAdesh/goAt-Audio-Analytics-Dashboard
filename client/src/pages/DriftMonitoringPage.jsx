
import React, { useEffect, useState } from 'react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import {
  Activity,
  ArrowDownUp,
  CheckCircle2,
  ShieldAlert,
  TrendingUp,
  Users,
  Wallet,
} from 'lucide-react'

import { api } from '@/api/client'
import { ChartCard } from '@/components/common/ChartCard'
import { ErrorState } from '@/components/common/ErrorState'
import { LoadingState } from '@/components/common/LoadingState'
import { Badge } from '@/components/ui/badge'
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
  formatINR,
  formatNumber,
  formatPercent,
} from '@/utils/formatters'

// Distinct colors for each customer segment
const SEGMENT_CHART_COLORS = [
  '#2563EB', // Blue
  '#8B5CF6', // Violet
  '#14B8A6', // Teal
  '#F59E0B', // Amber
]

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

function MetricCard({ icon: Icon, label, value, description, accent = 'blue' }) {
  const accents = {
    blue: 'bg-blue-50 text-blue-600',
    teal: 'bg-teal-50 text-teal-600',
    violet: 'bg-violet-50 text-violet-600',
    amber: 'bg-amber-50 text-amber-600',
  }

  return (
    <Card className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-medium text-slate-500">{label}</p>
          <p className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
            {value}
          </p>
          <p className="mt-1 text-xs text-slate-400">{description}</p>
        </div>
        <div className={`rounded-xl p-3 ${accents[accent]}`}>
          <Icon size={19} />
        </div>
      </div>
    </Card>
  )
}

function SpendingGroupCard({ grp, idx }) {
  const isHigh = grp.spending_group.toLowerCase().includes('high')

  return (
    <Card className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span
            className={`h-3 w-3 rounded-full ${
              isHigh ? 'bg-blue-600' : 'bg-teal-500'
            }`}
          />
          <h3 className="text-base font-bold text-slate-900">
            {grp.spending_group} Cohort
          </h3>
        </div>

        <Badge variant={isHigh ? 'default' : 'success'}>
          {formatPercent(grp.share_pct)} of base
        </Badge>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Customers
          </p>
          <p className="mt-2 text-lg font-bold text-slate-900 tabular-nums">
            {formatNumber(grp.customer_count)}
          </p>
        </div>

        <div className="rounded-xl border border-blue-100 bg-blue-50/60 p-3">
          <p className="text-[10px] font-bold uppercase tracking-wider text-blue-500">
            Avg Profile Spend
          </p>
          <p className="mt-2 text-lg font-bold text-blue-700 tabular-nums">
            {formatINR(grp.average_spending)}
          </p>
        </div>

        <div className="rounded-xl border border-teal-100 bg-teal-50/60 p-3">
          <p className="text-[10px] font-bold uppercase tracking-wider text-teal-600">
            Avg Order Revenue
          </p>
          <p className="mt-2 text-lg font-bold text-teal-700 tabular-nums">
            {formatINR(grp.average_order_revenue)}
          </p>
        </div>
      </div>

      <p className="mt-4 text-xs leading-5 text-slate-500">
        {idx === 0
          ? 'Derived via 2-bin spend partitioning matching detect_drift.py.'
          : 'Upper spend tier customers tracked against realized order revenue dispersion.'}
      </p>
    </Card>
  )
}

export function DriftMonitoringPage({ filters }) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [refreshTick, setRefreshTick] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    setLoading(true)
    setError(null)

    api
      .getDrift({ city: filters.city }, { signal: controller.signal })
      .then(setData)
      .catch((err) => {
        if (err.name !== 'AbortError') setError(err.message)
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })

    return () => controller.abort()
  }, [filters.city, refreshTick])

  if (loading) return <LoadingState cards={2} />

  if (error) {
    return (
      <ErrorState
        message={error}
        onRetry={() => setRefreshTick((t) => t + 1)}
      />
    )
  }

  if (!data) return null

  return (
    <div className="space-y-8 pb-8">

      {/* Page introduction */}
      <section className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-7">
        <div className="absolute right-0 top-0 h-40 w-40 rounded-full bg-blue-100/70 blur-3xl" />

        <div className="relative flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
              <Activity size={13} />
              Model performance intelligence
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Drift Monitoring
            </h1>

            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
              Monitor changes in customer spending behavior, compare revenue
              distributions, and identify statistical shifts across time periods.
            </p>
          </div>

          <div className="relative rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Monitoring module
            </p>
            <p className="mt-1 text-sm font-semibold text-slate-800">
              Distribution & Temporal Drift
            </p>
          </div>
        </div>
      </section>

      {/* Spending cohorts */}
      <section>
        <SectionHeading
          eyebrow="Customer spending intelligence"
          title="Spending Cohort Analysis"
          description="Compare customer volume and revenue characteristics across spending groups."
        />

        <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
          {data.spending_groups.map((grp, idx) => (
            <SpendingGroupCard
              key={grp.spending_group}
              grp={grp}
              idx={idx}
            />
          ))}
        </div>
      </section>

      {/* Distribution charts */}
      <section>
        <SectionHeading
          eyebrow="Distribution monitoring"
          title="Revenue and Spending Distributions"
          description="Compare customer concentrations across revenue and spending brackets for all four segments."
        />

        <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">

          <ChartCard
            title="Order Revenue Distribution"
            subtitle="Customer counts across realized order-revenue brackets (INR ₹)"
          >
            <div className="h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={data.revenue_histogram}
                  margin={{ top: 12, right: 12, left: 0, bottom: 5 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke={CHART_GRID_COLOR}
                    vertical={false}
                  />

                  <XAxis
                    dataKey="bucket"
                    tick={{ fill: CHART_AXIS_COLOR, fontSize: 11 }}
                    axisLine={{ stroke: CHART_GRID_COLOR }}
                    tickLine={false}
                  />

                  <YAxis
                    tick={{ fill: CHART_AXIS_COLOR, fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />

                  <Tooltip contentStyle={CHART_TOOLTIP_STYLE} />
                  <Legend
                    verticalAlign="bottom"
                    wrapperStyle={{ fontSize: '11px', paddingTop: '14px' }}
                  />

                  <Bar
                    dataKey="segment_0"
                    name="Segment 0"
                    stackId="revenue"
                    fill={SEGMENT_CHART_COLORS[0]}
                  />

                  <Bar
                    dataKey="segment_1"
                    name="Segment 1"
                    stackId="revenue"
                    fill={SEGMENT_CHART_COLORS[1]}
                  />

                  <Bar
                    dataKey="segment_2"
                    name="Segment 2"
                    stackId="revenue"
                    fill={SEGMENT_CHART_COLORS[2]}
                  />

                  <Bar
                    dataKey="segment_3"
                    name="Segment 3"
                    stackId="revenue"
                    fill={SEGMENT_CHART_COLORS[3]}
                    radius={[5, 5, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>

          <ChartCard
            title="Customer Spend Profile"
            subtitle="Customer counts across total spending brackets (INR ₹)"
          >
            <div className="h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={data.spending_histogram}
                  margin={{ top: 12, right: 12, left: 0, bottom: 5 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke={CHART_GRID_COLOR}
                    vertical={false}
                  />

                  <XAxis
                    dataKey="bucket"
                    tick={{ fill: CHART_AXIS_COLOR, fontSize: 11 }}
                    axisLine={{ stroke: CHART_GRID_COLOR }}
                    tickLine={false}
                  />

                  <YAxis
                    tick={{ fill: CHART_AXIS_COLOR, fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />

                  <Tooltip contentStyle={CHART_TOOLTIP_STYLE} />
                  <Legend
                    verticalAlign="bottom"
                    wrapperStyle={{ fontSize: '11px', paddingTop: '14px' }}
                  />

                  <Bar
                    dataKey="segment_0"
                    name="Segment 0"
                    stackId="spending"
                    fill={SEGMENT_CHART_COLORS[0]}
                  />

                  <Bar
                    dataKey="segment_1"
                    name="Segment 1"
                    stackId="spending"
                    fill={SEGMENT_CHART_COLORS[1]}
                  />

                  <Bar
                    dataKey="segment_2"
                    name="Segment 2"
                    stackId="spending"
                    fill={SEGMENT_CHART_COLORS[2]}
                  />

                  <Bar
                    dataKey="segment_3"
                    name="Segment 3"
                    stackId="spending"
                    fill={SEGMENT_CHART_COLORS[3]}
                    radius={[5, 5, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>
        </div>
      </section>

      {/* Temporal comparison */}
      <section>
        <SectionHeading
          eyebrow="Temporal drift detection"
          title="Year-over-Year Performance"
          description="Compare the 2025 baseline with 2026 observations and inspect statistical drift signals."
        />

        <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">

          <ChartCard
            title="2025 vs 2026 Temporal Comparison"
            subtitle="Normalized by active calendar days across both order years"
            action={<ArrowDownUp className="h-4 w-4 text-blue-600" />}
          >
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Metric</TableHead>
                    <TableHead className="text-right whitespace-nowrap">2025</TableHead>
                    <TableHead className="text-right whitespace-nowrap">2026</TableHead>
                    <TableHead className="text-right">Delta</TableHead>
                    <TableHead className="text-right">Status</TableHead>
                  </TableRow>
                </TableHeader>

                <TableBody>
                  {data.period_comparison.map((row) => {
                    const isCurrency = row.metric.includes('₹')

                    return (
                      <TableRow key={row.metric}>
                        <TableCell className="font-semibold text-slate-800">
                          {row.metric}
                        </TableCell>

                        <TableCell className="text-right whitespace-nowrap tabular-nums">
                          {isCurrency
                            ? formatINR(row.baseline_2025, 2)
                            : row.baseline_2025}
                        </TableCell>

                        <TableCell className="text-right whitespace-nowrap font-semibold text-slate-900 tabular-nums">
                          {isCurrency
                            ? formatINR(row.current_2026, 2)
                            : row.current_2026}
                        </TableCell>

                        <TableCell
                          className={`text-right whitespace-nowrap font-semibold tabular-nums ${
                            row.change_pct >= 0
                              ? 'text-emerald-600'
                              : 'text-rose-600'
                          }`}
                        >
                          {row.change_pct >= 0 ? '+' : ''}
                          {row.change_pct}%
                        </TableCell>

                        <TableCell className="text-right">
                          <Badge
                            variant={
                              row.drift_status === 'Stable'
                                ? 'success'
                                : row.drift_status === 'Moderate Shift'
                                  ? 'warning'
                                  : 'destructive'
                            }
                          >
                            {row.drift_status}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    )
                  })}
                </TableBody>
              </Table>
            </div>
          </ChartCard>

          <ChartCard
            title="Statistical Drift Telemetry"
            subtitle="Kolmogorov-Smirnov test and Population Stability Index"
            action={<Activity className="h-4 w-4 text-violet-600" />}
          >
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Distribution Check</TableHead>
                    <TableHead className="text-right">KS Stat</TableHead>
                    <TableHead className="text-right">p-value</TableHead>
                    <TableHead className="text-right">PSI</TableHead>
                    <TableHead className="text-right">Verdict</TableHead>
                  </TableRow>
                </TableHeader>

                <TableBody>
                  {data.statistical_tests.map((t) => (
                    <TableRow key={t.feature}>
                      <TableCell className="font-semibold text-slate-800">
                        {t.feature}
                      </TableCell>

                      <TableCell className="text-right tabular-nums">
                        {t.ks_statistic.toFixed(4)}
                      </TableCell>

                      <TableCell className="text-right font-semibold text-blue-700 tabular-nums">
                        {t.p_value.toFixed(4)}
                      </TableCell>

                      <TableCell className="text-right font-semibold text-slate-800 tabular-nums">
                        {t.psi.toFixed(4)}
                      </TableCell>

                      <TableCell className="text-right">
                        <Badge variant={t.drift_detected ? 'warning' : 'success'}>
                          {t.drift_detected ? (
                            <ShieldAlert className="mr-1 h-3 w-3" />
                          ) : (
                            <CheckCircle2 className="mr-1 h-3 w-3" />
                          )}
                          {t.status}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>

            <div className="mt-4 rounded-xl border border-amber-100 bg-amber-50/70 p-3">
              <p className="text-xs leading-5 text-amber-800">
                <strong>Detection thresholds:</strong> p-value below 0.05 or
                PSI greater than or equal to 0.10 flags a distribution shift.
              </p>
            </div>
          </ChartCard>
        </div>
      </section>

      <div className="border-t border-slate-200 pt-4">
        <p className="text-xs text-slate-400">
          Model monitoring · Statistical drift · goAt Audio Analytics
        </p>
      </div>
    </div>
  )
}
