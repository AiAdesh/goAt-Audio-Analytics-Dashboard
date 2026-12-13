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
import { Activity, ArrowDownUp, CheckCircle2, ShieldAlert } from 'lucide-react'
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
  SEGMENT_COLORS,
  formatINR,
  formatNumber,
  formatPercent,
} from '@/utils/formatters'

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
  if (error) return <ErrorState message={error} onRetry={() => setRefreshTick((t) => t + 1)} />
  if (!data) return null

  return (
    <div className="space-y-6">
      {/* Low vs High Spending Cohorts */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {data.spending_groups.map((grp, idx) => {
          const isHigh = grp.spending_group.toLowerCase().includes('high')
          return (
            <Card key={grp.spending_group} className="p-5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span
                    className={`h-2.5 w-2.5 rounded-full ${
                      isHigh ? 'bg-blue-600' : 'bg-teal-600'
                    }`}
                  />
                  <h3 className="text-sm font-bold text-[#0F172A]">
                    {grp.spending_group} Cohort
                  </h3>
                </div>
                <Badge variant={isHigh ? 'default' : 'success'}>
                  {formatPercent(grp.share_pct)} of base
                </Badge>
              </div>

              <div className="mt-4 grid grid-cols-3 gap-3">
                <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                    Customers
                  </p>
                  <p className="mt-1 text-lg font-bold text-[#0F172A] font-mono-num">
                    {formatNumber(grp.customer_count)}
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                    Avg Profile Spend
                  </p>
                  <p className="mt-1 text-lg font-bold text-blue-700 font-mono-num">
                    {formatINR(grp.average_spending)}
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                    Avg Order Rev
                  </p>
                  <p className="mt-1 text-lg font-bold text-teal-700 font-mono-num">
                    {formatINR(grp.average_order_revenue)}
                  </p>
                </div>
              </div>

              <p className="mt-3 text-[11px] text-slate-500">
                {idx === 0
                  ? 'Derived via 2-bin spend partitioning matching detect_drift.py.'
                  : 'Upper spend tier customers tracked against realized order revenue dispersion.'}
              </p>
            </Card>
          )
        })}
      </div>

      {/* Revenue & Spend Histograms */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <ChartCard
          title="Order Revenue Distribution by Segment"
          subtitle="Customer counts across realized order-revenue brackets (INR ₹)"
        >
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={data.revenue_histogram}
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
                <Bar dataKey="segment_0" name="Seg 0" stackId="h" fill={SEGMENT_COLORS[0]} />
                <Bar dataKey="segment_1" name="Seg 1" stackId="h" fill={SEGMENT_COLORS[1]} />
                <Bar dataKey="segment_2" name="Seg 2" stackId="h" fill={SEGMENT_COLORS[2]} />
                <Bar
                  dataKey="segment_3"
                  name="Seg 3"
                  stackId="h"
                  fill={SEGMENT_COLORS[3]}
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        <ChartCard
          title="Customer Spend Profile Distribution"
          subtitle="Customer counts across total_spent brackets (INR ₹)"
        >
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={data.spending_histogram}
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
                <Bar dataKey="segment_0" name="Seg 0" stackId="s" fill={SEGMENT_COLORS[0]} />
                <Bar dataKey="segment_1" name="Seg 1" stackId="s" fill={SEGMENT_COLORS[1]} />
                <Bar dataKey="segment_2" name="Seg 2" stackId="s" fill={SEGMENT_COLORS[2]} />
                <Bar
                  dataKey="segment_3"
                  name="Seg 3"
                  stackId="s"
                  fill={SEGMENT_COLORS[3]}
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>
      </div>

      {/* Temporal Comparison & Statistical Tests */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <ChartCard
          title="2025 vs 2026 Temporal Drift Comparison"
          subtitle="Normalized by active calendar days across both order years"
          action={<ArrowDownUp className="h-4 w-4 text-blue-600" />}
        >
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Metric</TableHead>
                <TableHead className="text-right">2025 Baseline</TableHead>
                <TableHead className="text-right">2026 Current</TableHead>
                <TableHead className="text-right">Delta</TableHead>
                <TableHead className="text-right">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.period_comparison.map((row) => {
                const isCurrency = row.metric.includes('₹')
                return (
                  <TableRow key={row.metric}>
                    <TableCell className="font-semibold text-[#0F172A]">
                      {row.metric}
                    </TableCell>
                    <TableCell className="text-right font-mono-num">
                      {isCurrency
                        ? formatINR(row.baseline_2025, 2)
                        : row.baseline_2025}
                    </TableCell>
                    <TableCell className="text-right font-mono-num font-semibold text-[#0F172A]">
                      {isCurrency
                        ? formatINR(row.current_2026, 2)
                        : row.current_2026}
                    </TableCell>
                    <TableCell
                      className={`text-right font-mono-num font-semibold ${
                        row.change_pct >= 0 ? 'text-emerald-600' : 'text-amber-600'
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
        </ChartCard>

        <ChartCard
          title="Statistical Drift Telemetry (KS-Test & PSI)"
          subtitle="Two-sample Kolmogorov-Smirnov test & Population Stability Index"
          action={<Activity className="h-4 w-4 text-blue-600" />}
        >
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
                  <TableCell className="font-semibold text-[#0F172A]">
                    {t.feature}
                  </TableCell>
                  <TableCell className="text-right font-mono-num">
                    {t.ks_statistic.toFixed(4)}
                  </TableCell>
                  <TableCell className="text-right font-mono-num text-blue-700 font-semibold">
                    {t.p_value.toFixed(4)}
                  </TableCell>
                  <TableCell className="text-right font-mono-num font-semibold text-[#0F172A]">
                    {t.psi.toFixed(4)}
                  </TableCell>
                  <TableCell className="text-right">
                    <Badge variant={t.drift_detected ? 'warning' : 'success'}>
                      {t.drift_detected ? (
                        <ShieldAlert className="h-3 w-3" />
                      ) : (
                        <CheckCircle2 className="h-3 w-3" />
                      )}
                      {t.status}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <p className="mt-3 text-[11px] text-slate-500">
            Thresholds: p-value &lt; 0.05 or PSI ≥ 0.10 flags a distribution shift.
          </p>
        </ChartCard>
      </div>
    </div>
  )
}
