import React, { useEffect, useState } from 'react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ComposedChart,
  Legend,
  Line,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import {
  CheckCircle2,
  Clock,
  LifeBuoy,
  MessageSquare,
  Star,
} from 'lucide-react'
import { api } from '@/api/client'
import { ChartCard } from '@/components/common/ChartCard'
import { ErrorState } from '@/components/common/ErrorState'
import { KpiCard } from '@/components/common/KpiCard'
import { LoadingState } from '@/components/common/LoadingState'
import { Badge } from '@/components/ui/badge'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  CHART_AXIS_COLOR,
  CHART_GRID_COLOR,
  CHART_TOOLTIP_STYLE,
  SEGMENT_BADGE_CLASSES,
  SEGMENT_COLORS,
  formatNumber,
  formatPercent,
} from '@/utils/formatters'

const SENTIMENT_COLORS = ['#0D9488', '#D97706', '#E11D48']

const STATUS_COLORS = {
  Resolved: '#0D9488',
  'In Progress': '#2563EB',
  Open: '#D97706',
}

export function ReviewsSupportPage({ filters }) {
  const [selectedProduct, setSelectedProduct] = useState('all')
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [refreshTick, setRefreshTick] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    setLoading(true)
    setError(null)

    Promise.all([
      api.getProducts(filters, { signal: controller.signal }),
      api.getReviews(
        { ...filters, product_id: selectedProduct },
        { signal: controller.signal },
      ),
      api.getSupport(filters, { signal: controller.signal }),
    ])
      .then(([products, reviews, support]) => {
        setData({ products, reviews, support })
      })
      .catch((err) => {
        if (err.name !== 'AbortError') setError(err.message)
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })

    return () => controller.abort()
  }, [filters.city, filters.segment, selectedProduct, refreshTick])

  if (loading) return <LoadingState cards={4} />
  if (error) return <ErrorState message={error} onRetry={() => setRefreshTick((t) => t + 1)} />
  if (!data) return null

  const { products: prodPayload, reviews: revPayload, support: supPayload } = data

  return (
    <div className="space-y-6">
      {/* Unified Customer Experience KPI Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          title="Average Review Rating"
          value={`${revPayload.average_rating} / 5.0 ★`}
          subtitle={`${formatNumber(revPayload.total_reviews)} total customer reviews`}
          icon={Star}
          accent="amber"
        />
        <KpiCard
          title="Positive Sentiment"
          value={formatPercent(revPayload.sentiment_split[0]?.share_pct || 0)}
          subtitle={`${formatNumber(revPayload.sentiment_split[0]?.count || 0)} four- & five-star reviews`}
          icon={MessageSquare}
          accent="teal"
        />
        <KpiCard
          title="Support Resolution Rate"
          value={formatPercent(supPayload.resolution_rate_pct)}
          subtitle={`${formatNumber(supPayload.resolved_tickets)} of ${formatNumber(supPayload.total_tickets)} tickets resolved`}
          icon={CheckCircle2}
          accent="blue"
          badge={
            <>
              <span className="text-slate-500">Open Queue</span>
              <span className="font-semibold text-amber-700 font-mono-num">
                {formatNumber(supPayload.open_tickets)} open
              </span>
            </>
          }
        />
        <KpiCard
          title="Avg Resolution SLA"
          value={`${supPayload.avg_resolution_hours} hrs`}
          subtitle={`Median resolution: ${supPayload.median_resolution_hours} hrs`}
          icon={Clock}
          accent="indigo"
        />
      </div>

      {/* Tabbed Reviews & Support Workspace */}
      <Tabs defaultValue="reviews">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <TabsList>
            <TabsTrigger value="reviews">
              <Star className="h-3.5 w-3.5 text-amber-500" />
              Reviews & Sentiment ({formatNumber(revPayload.total_reviews)})
            </TabsTrigger>
            <TabsTrigger value="support">
              <LifeBuoy className="h-3.5 w-3.5 text-blue-600" />
              Support Tickets & SLA ({formatNumber(supPayload.total_tickets)})
            </TabsTrigger>
          </TabsList>
        </div>

        {/* REVIEWS TAB */}
        <TabsContent value="reviews" className="space-y-5">
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
            <ChartCard
              title="Star Rating Distribution"
              subtitle="Breakdown across 1★ – 5★ customer ratings"
              action={
                <Select value={selectedProduct} onValueChange={setSelectedProduct}>
                  <SelectTrigger className="w-[175px] h-8" aria-label="Filter reviews by product">
                    <SelectValue placeholder="All Products" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Products</SelectItem>
                    {prodPayload.products.map((p) => (
                      <SelectItem key={p.product_id} value={p.product_id}>
                        {p.product_name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              }
            >
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={revPayload.rating_distribution}
                    layout="vertical"
                    margin={{ top: 6, right: 16, left: 6, bottom: 0 }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke={CHART_GRID_COLOR}
                      horizontal={false}
                    />
                    <XAxis
                      type="number"
                      tick={{ fill: CHART_AXIS_COLOR, fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      type="category"
                      dataKey="rating"
                      tickFormatter={(v) => `${v} ★`}
                      tick={{ fill: '#D97706', fontSize: 12, fontWeight: 600 }}
                      axisLine={false}
                      tickLine={false}
                      width={42}
                    />
                    <Tooltip
                      contentStyle={CHART_TOOLTIP_STYLE}
                      formatter={(v, _, props) => [
                        `${formatNumber(v)} (${formatPercent(props.payload.share_pct)})`,
                        'Reviews',
                      ]}
                    />
                    <Bar dataKey="count" fill="#2563EB" radius={[0, 6, 6, 0]} barSize={20} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </ChartCard>

            <ChartCard
              title="Sentiment Polarity Split"
              subtitle="Positive (4–5★), Neutral (3★), Negative (1–2★)"
            >
              <div className="h-48 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={revPayload.sentiment_split}
                      dataKey="count"
                      nameKey="label"
                      cx="50%"
                      cy="50%"
                      innerRadius={48}
                      outerRadius={72}
                      paddingAngle={3}
                      stroke="#FFFFFF"
                      strokeWidth={2}
                    >
                      {revPayload.sentiment_split.map((entry, idx) => (
                        <Cell
                          key={entry.label}
                          fill={SENTIMENT_COLORS[idx % SENTIMENT_COLORS.length]}
                        />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={CHART_TOOLTIP_STYLE}
                      formatter={(val) => [formatNumber(val), 'Reviews']}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-2 space-y-1.5">
                {revPayload.sentiment_split.map((s, idx) => (
                  <div key={s.label} className="flex items-center justify-between text-xs">
                    <span className="flex items-center gap-2 text-slate-700">
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: SENTIMENT_COLORS[idx] }}
                      />
                      {s.label}
                    </span>
                    <span className="font-mono-num text-[#0F172A] font-semibold">
                      {formatNumber(s.count)} ({formatPercent(s.share_pct)})
                    </span>
                  </div>
                ))}
              </div>
            </ChartCard>

            <ChartCard
              title="Ratings by Segment & Product"
              subtitle="Average rating across segments and catalog SKUs"
            >
              <div className="space-y-4">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 mb-2">
                    By Customer Segment
                  </p>
                  <div className="space-y-2">
                    {revPayload.by_segment.map((s) => (
                      <div
                        key={s.segment}
                        className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs"
                      >
                        <span className="font-medium text-slate-700">
                          Seg {s.segment}: {s.segment_name}
                        </span>
                        <span className="font-mono-num font-semibold text-amber-600">
                          {s.average_rating} ★{' '}
                          <span className="text-slate-400 font-normal">
                            ({formatNumber(s.review_count)})
                          </span>
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 mb-2">
                    By Product Line
                  </p>
                  <div className="space-y-1.5">
                    {revPayload.by_product.map((p) => (
                      <div
                        key={p.product_id}
                        className="flex items-center justify-between text-xs px-1"
                      >
                        <span className="text-slate-700 truncate">{p.product_name}</span>
                        <span className="font-mono-num text-blue-700 font-semibold shrink-0 ml-2">
                          {p.average_rating} ★ · {formatPercent(p.positive_pct, 0)} pos
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </ChartCard>
          </div>

          <ChartCard
            title="Latest Customer Reviews"
            subtitle="Recent review entries matching active city, segment, and product filters"
          >
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
              {revPayload.recent_reviews.map((r) => (
                <div
                  key={r.review_id}
                  className="rounded-xl border border-slate-200 bg-slate-50/50 p-3.5 text-xs flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-[#0F172A]">
                        {r.product_name}
                      </span>
                      <span className="font-mono-num text-amber-500 font-semibold">
                        {'★'.repeat(r.rating)}
                        <span className="text-slate-300">{'★'.repeat(5 - r.rating)}</span>
                      </span>
                    </div>
                    <p className="mt-2 text-slate-600 leading-relaxed">
                      “{r.review_text}”
                    </p>
                  </div>
                  <div className="mt-3 pt-2 border-t border-slate-200/80 flex items-center justify-between text-[11px] text-slate-500">
                    <span className="font-mono-num">
                      Cust #{r.customer_id} · {r.city}
                    </span>
                    <span
                      className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${
                        SEGMENT_BADGE_CLASSES[r.segment] || ''
                      }`}
                    >
                      Seg {r.segment}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </ChartCard>
        </TabsContent>

        {/* SUPPORT TAB */}
        <TabsContent value="support" className="space-y-5">
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
            <ChartCard
              title="Tickets by Issue Category & Status"
              subtitle="Stacked ticket counts across all 5 support categories"
              className="lg:col-span-2"
            >
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={supPayload.by_issue_type}
                    margin={{ top: 8, right: 12, left: 0, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke={CHART_GRID_COLOR} />
                    <XAxis
                      dataKey="issue_type"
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
                    <Bar
                      dataKey="resolved_tickets"
                      name="Resolved"
                      stackId="s"
                      fill={STATUS_COLORS.Resolved}
                    />
                    <Bar
                      dataKey="in_progress_tickets"
                      name="In Progress"
                      stackId="s"
                      fill={STATUS_COLORS['In Progress']}
                    />
                    <Bar
                      dataKey="open_tickets"
                      name="Open"
                      stackId="s"
                      fill={STATUS_COLORS.Open}
                      radius={[4, 4, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </ChartCard>

            <ChartCard
              title="Ticket Status Mix"
              subtitle="Current resolution pipeline share"
            >
              <div className="h-52 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={supPayload.by_status}
                      dataKey="count"
                      nameKey="status"
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={76}
                      paddingAngle={3}
                      stroke="#FFFFFF"
                      strokeWidth={2}
                    >
                      {supPayload.by_status.map((entry) => (
                        <Cell
                          key={entry.status}
                          fill={STATUS_COLORS[entry.status] || '#64748B'}
                        />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={CHART_TOOLTIP_STYLE}
                      formatter={(v) => [formatNumber(v), 'Tickets']}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-2 space-y-2">
                {supPayload.by_status.map((s) => (
                  <div key={s.status} className="flex items-center justify-between text-xs">
                    <span className="flex items-center gap-2 text-slate-700">
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: STATUS_COLORS[s.status] }}
                      />
                      {s.status}
                    </span>
                    <span className="font-mono-num text-[#0F172A] font-semibold">
                      {formatNumber(s.count)} ({formatPercent(s.share_pct)})
                    </span>
                  </div>
                ))}
              </div>
            </ChartCard>
          </div>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            <ChartCard
              title="Monthly Ticket Volume & Avg Resolution Hours"
              subtitle="24-month support demand vs average SLA resolution time"
            >
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart
                    data={supPayload.monthly_trend}
                    margin={{ top: 10, right: 12, left: 0, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke={CHART_GRID_COLOR} />
                    <XAxis
                      dataKey="month"
                      tick={{ fill: CHART_AXIS_COLOR, fontSize: 11 }}
                      tickLine={false}
                      axisLine={{ stroke: CHART_GRID_COLOR }}
                      minTickGap={24}
                    />
                    <YAxis
                      yAxisId="left"
                      tick={{ fill: CHART_AXIS_COLOR, fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      yAxisId="right"
                      orientation="right"
                      domain={[0, 'dataMax + 10']}
                      tick={{ fill: '#D97706', fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                      unit="h"
                    />
                    <Tooltip contentStyle={CHART_TOOLTIP_STYLE} />
                    <Legend wrapperStyle={{ fontSize: '11px' }} />
                    <Bar
                      yAxisId="left"
                      dataKey="total_tickets"
                      name="Total Tickets"
                      fill="#2563EB"
                      radius={[4, 4, 0, 0]}
                    />
                    <Line
                      yAxisId="right"
                      type="monotone"
                      dataKey="avg_resolution_hours"
                      name="Avg Resolution (hrs)"
                      stroke="#D97706"
                      strokeWidth={2.2}
                      dot={false}
                    />
                  </ComposedChart>
                </ResponsiveContainer>
              </div>
            </ChartCard>

            <ChartCard
              title="Issue SLA & Segment Ticket Load"
              subtitle="Average resolution hours by issue category and segment"
            >
              <div className="space-y-5">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Issue Type</TableHead>
                      <TableHead className="text-right">Tickets</TableHead>
                      <TableHead className="text-right">Open</TableHead>
                      <TableHead className="text-right">Avg SLA</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {supPayload.by_issue_type.map((i) => (
                      <TableRow key={i.issue_type}>
                        <TableCell className="font-semibold text-[#0F172A]">
                          {i.issue_type}
                        </TableCell>
                        <TableCell className="text-right font-mono-num">
                          {formatNumber(i.total_tickets)}
                        </TableCell>
                        <TableCell className="text-right font-mono-num text-amber-700 font-semibold">
                          {formatNumber(i.open_tickets)}
                        </TableCell>
                        <TableCell className="text-right font-mono-num text-blue-700 font-semibold">
                          {i.avg_resolution_hours} hrs
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>

                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 mb-2">
                    Tickets by Customer Segment
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {supPayload.by_segment.map((s) => (
                      <div
                        key={s.segment}
                        className="rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-2 flex items-center justify-between text-xs"
                      >
                        <span className="flex items-center gap-2 text-slate-700 truncate">
                          <span
                            className="h-2 w-2 rounded-full shrink-0"
                            style={{ backgroundColor: SEGMENT_COLORS[s.segment] }}
                          />
                          <span className="truncate font-medium">Seg {s.segment}</span>
                        </span>
                        <span className="font-mono-num text-[#0F172A] font-semibold shrink-0 ml-2">
                          {formatNumber(s.total_tickets)} · {s.avg_resolution_hours}h
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </ChartCard>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
