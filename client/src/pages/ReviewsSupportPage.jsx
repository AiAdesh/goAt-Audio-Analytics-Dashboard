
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
  Headphones,
} from 'lucide-react'

import { api } from '@/api/client'
import { ChartCard } from '@/components/common/ChartCard'
import { ErrorState } from '@/components/common/ErrorState'
import { LoadingState } from '@/components/common/LoadingState'
import { Card } from '@/components/ui/card'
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

function SummaryCard({ icon: Icon, label, value, description, accent = 'blue', extra }) {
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
      {extra && <div className="mt-3 border-t border-slate-100 pt-3">{extra}</div>}
    </Card>
  )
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

  if (error) {
    return (
      <ErrorState
        message={error}
        onRetry={() => setRefreshTick((t) => t + 1)}
      />
    )
  }

  if (!data) return null

  const {
    products: prodPayload,
    reviews: revPayload,
    support: supPayload,
  } = data

  return (
    <div className="space-y-8 pb-8">

      {/* Page introduction */}
      <section className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-7">
        <div className="absolute right-0 top-0 h-40 w-40 rounded-full bg-blue-50/80 blur-3xl" />

        <div className="relative flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
              <MessageSquare size={13} />
              Customer experience intelligence
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Reviews & Support
            </h1>

            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
              Monitor customer satisfaction, understand review sentiment,
              analyze support demand, and track ticket resolution performance.
            </p>
          </div>

          <div className="relative shrink-0 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Experience monitoring
            </p>
            <p className="mt-1 text-sm font-semibold text-slate-800">
              Reviews & Support
            </p>
          </div>
        </div>
      </section>

      {/* KPI cards */}
      <section>
        <SectionHeading
          eyebrow="Customer experience overview"
          title="Satisfaction and support performance"
          description="Key indicators covering customer feedback and support operations."
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <SummaryCard
            icon={Star}
            label="Average Review Rating"
            value={`${revPayload.average_rating} / 5.0`}
            description={`${formatNumber(revPayload.total_reviews)} total customer reviews`}
            accent="amber"
          />

          <SummaryCard
            icon={MessageSquare}
            label="Positive Sentiment"
            value={formatPercent(revPayload.sentiment_split[0]?.share_pct || 0)}
            description={`${formatNumber(revPayload.sentiment_split[0]?.count || 0)} four- and five-star reviews`}
            accent="teal"
          />

          <SummaryCard
            icon={CheckCircle2}
            label="Support Resolution Rate"
            value={formatPercent(supPayload.resolution_rate_pct)}
            description={`${formatNumber(supPayload.resolved_tickets)} of ${formatNumber(supPayload.total_tickets)} tickets resolved`}
            accent="blue"
            extra={
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-500">Open ticket queue</span>
                <span className="font-semibold text-amber-700">
                  {formatNumber(supPayload.open_tickets)} open
                </span>
              </div>
            }
          />

          <SummaryCard
            icon={Clock}
            label="Average Resolution SLA"
            value={`${supPayload.avg_resolution_hours} hrs`}
            description={`Median resolution: ${supPayload.median_resolution_hours} hrs`}
            accent="indigo"
          />
        </div>
      </section>

      {/* Workspace tabs */}
      <Tabs defaultValue="reviews">
        <div className="rounded-2xl border border-slate-200 bg-white p-2 shadow-sm">
          <TabsList className="grid h-auto w-full grid-cols-2 gap-2 bg-transparent">
            <TabsTrigger
              value="reviews"
              className="flex items-center justify-center gap-2 rounded-xl px-3 py-3 text-xs sm:text-sm"
            >
              <Star className="h-4 w-4 text-amber-500" />
              <span>Reviews & Sentiment</span>
              <span className="hidden rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600 sm:inline-flex">
                {formatNumber(revPayload.total_reviews)}
              </span>
            </TabsTrigger>

            <TabsTrigger
              value="support"
              className="flex items-center justify-center gap-2 rounded-xl px-3 py-3 text-xs sm:text-sm"
            >
              <LifeBuoy className="h-4 w-4 text-blue-600" />
              <span>Support Tickets & SLA</span>
              <span className="hidden rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600 sm:inline-flex">
                {formatNumber(supPayload.total_tickets)}
              </span>
            </TabsTrigger>
          </TabsList>
        </div>

        {/* REVIEWS TAB */}
        <TabsContent value="reviews" className="mt-5 space-y-5">

          <section>
            <SectionHeading
              eyebrow="Review intelligence"
              title="Customer ratings and sentiment"
              description="Explore rating distributions, overall sentiment, and feedback across products and customer segments."
            />

            <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
              <div className="xl:col-span-2">
                <ChartCard
                  title="Star Rating Distribution"
                  subtitle="Breakdown across one- to five-star customer ratings"
                  action={
                    <Select
                      value={selectedProduct}
                      onValueChange={setSelectedProduct}
                    >
                      <SelectTrigger
                        className="h-9 w-[175px]"
                        aria-label="Filter reviews by product"
                      >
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
                  <div className="h-72 w-full">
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

                        <Bar
                          dataKey="count"
                          fill="#2563EB"
                          radius={[0, 6, 6, 0]}
                          barSize={22}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </ChartCard>
              </div>

              <ChartCard
                title="Sentiment Polarity Split"
                subtitle="Positive, neutral, and negative review distribution"
              >
                <div className="h-52 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={revPayload.sentiment_split}
                        dataKey="count"
                        nameKey="label"
                        cx="50%"
                        cy="50%"
                        innerRadius={50}
                        outerRadius={78}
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

                <div className="mt-2 space-y-2">
                  {revPayload.sentiment_split.map((s, idx) => (
                    <div
                      key={s.label}
                      className="flex items-center justify-between text-xs"
                    >
                      <span className="flex items-center gap-2 text-slate-700">
                        <span
                          className="h-2.5 w-2.5 rounded-full"
                          style={{ backgroundColor: SENTIMENT_COLORS[idx] }}
                        />
                        {s.label}
                      </span>
                      <span className="font-semibold tabular-nums text-slate-800">
                        {formatNumber(s.count)} ({formatPercent(s.share_pct)})
                      </span>
                    </div>
                  ))}
                </div>
              </ChartCard>
            </div>
          </section>

          {/* Ratings by segment and product */}
          <section>
            <SectionHeading
              eyebrow="Feedback breakdown"
              title="Ratings across segments and products"
              description="Compare average customer ratings and positive feedback contribution."
            />

            <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
              <ChartCard
                title="Ratings by Customer Segment"
                subtitle="Average rating and review volume across customer groups"
              >
                <div className="space-y-3">
                  {revPayload.by_segment.map((s) => (
                    <div
                      key={s.segment}
                      className="rounded-xl border border-slate-200 bg-slate-50/60 p-3"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2">
                          <span
                            className="h-3 w-3 rounded-full"
                            style={{
                              backgroundColor: SEGMENT_COLORS[s.segment],
                            }}
                          />
                          <span className="text-sm font-semibold text-slate-800">
                            Seg {s.segment}: {s.segment_name}
                          </span>
                        </div>

                        <span className="font-semibold text-amber-600">
                          {s.average_rating} ★
                        </span>
                      </div>

                      <div className="mt-2 flex items-center justify-between text-xs text-slate-500">
                        <span>Review volume</span>
                        <span className="font-medium tabular-nums text-slate-700">
                          {formatNumber(s.review_count)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </ChartCard>

              <ChartCard
                title="Ratings by Product Line"
                subtitle="Average product rating and positive sentiment share"
              >
                <div className="space-y-3">
                  {revPayload.by_product.map((p) => (
                    <div
                      key={p.product_id}
                      className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-3"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-slate-800">
                          {p.product_name}
                        </p>
                        <p className="mt-1 text-xs text-slate-400">
                          Positive reviews
                        </p>
                      </div>

                      <div className="shrink-0 text-right">
                        <p className="text-sm font-bold text-amber-600">
                          {p.average_rating} ★
                        </p>
                        <p className="mt-1 text-xs font-semibold text-blue-700">
                          {formatPercent(p.positive_pct, 0)} positive
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </ChartCard>
            </div>
          </section>

          {/* Latest reviews */}
          <section>
            <SectionHeading
              eyebrow="Voice of the customer"
              title="Latest Customer Reviews"
              description="Recent customer feedback matching active city, segment, and product filters."
            />

            <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
              {revPayload.recent_reviews.map((r) => (
                <Card
                  key={r.review_id}
                  className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition-shadow hover:shadow-md"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-sm font-semibold text-slate-900">
                        {r.product_name}
                      </span>

                      <span className="shrink-0 text-sm font-semibold text-amber-500">
                        {'★'.repeat(r.rating)}
                        <span className="text-slate-300">
                          {'★'.repeat(5 - r.rating)}
                        </span>
                      </span>
                    </div>

                    <p className="mt-3 text-sm leading-6 text-slate-600">
                      “{r.review_text}”
                    </p>
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-3 text-[11px] text-slate-500">
                    <span className="truncate">
                      Cust #{r.customer_id} · {r.city}
                    </span>

                    <span
                      className={`shrink-0 rounded-full border px-2 py-1 text-[10px] font-semibold ${
                        SEGMENT_BADGE_CLASSES[r.segment] || ''
                      }`}
                    >
                      Seg {r.segment}
                    </span>
                  </div>
                </Card>
              ))}
            </div>
          </section>
        </TabsContent>

        {/* SUPPORT TAB */}
        <TabsContent value="support" className="mt-5 space-y-5">

          <section>
            <SectionHeading
              eyebrow="Support operations"
              title="Ticket volume and resolution pipeline"
              description="Understand incoming support demand, ticket categories, and current resolution status."
            />

            <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
              <div className="xl:col-span-2">
                <ChartCard
                  title="Tickets by Issue Category & Status"
                  subtitle="Ticket counts across all support categories"
                >
                  <div className="h-80 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={supPayload.by_issue_type}
                        margin={{ top: 8, right: 12, left: 0, bottom: 0 }}
                      >
                        <CartesianGrid
                          strokeDasharray="3 3"
                          stroke={CHART_GRID_COLOR}
                          vertical={false}
                        />

                        <XAxis
                          dataKey="issue_type"
                          tick={{ fill: '#334155', fontSize: 11 }}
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
              </div>

              <ChartCard
                title="Ticket Status Mix"
                subtitle="Current resolution pipeline distribution"
              >
                <div className="h-56 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={supPayload.by_status}
                        dataKey="count"
                        nameKey="status"
                        cx="50%"
                        cy="50%"
                        innerRadius={52}
                        outerRadius={80}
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

                <div className="space-y-2">
                  {supPayload.by_status.map((s) => (
                    <div
                      key={s.status}
                      className="flex items-center justify-between text-xs"
                    >
                      <span className="flex items-center gap-2 text-slate-700">
                        <span
                          className="h-2.5 w-2.5 rounded-full"
                          style={{ backgroundColor: STATUS_COLORS[s.status] }}
                        />
                        {s.status}
                      </span>

                      <span className="font-semibold tabular-nums text-slate-800">
                        {formatNumber(s.count)} ({formatPercent(s.share_pct)})
                      </span>
                    </div>
                  ))}
                </div>
              </ChartCard>
            </div>
          </section>

          {/* SLA and support trends */}
          <section>
            <SectionHeading
              eyebrow="Service level analysis"
              title="Monitor support efficiency"
              description="Track monthly ticket demand, resolution times, and the workload across customer segments."
            />

            <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
              <ChartCard
                title="Monthly Ticket Volume & Resolution Hours"
                subtitle="24-month support demand compared with average resolution time"
              >
                <div className="h-80 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <ComposedChart
                      data={supPayload.monthly_trend}
                      margin={{ top: 10, right: 12, left: 0, bottom: 0 }}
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
                subtitle="Resolution efficiency by issue type and customer segment"
              >
                <div className="overflow-x-auto">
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
                          <TableCell className="whitespace-nowrap font-semibold text-slate-800">
                            {i.issue_type}
                          </TableCell>

                          <TableCell className="text-right tabular-nums">
                            {formatNumber(i.total_tickets)}
                          </TableCell>

                          <TableCell className="text-right font-semibold text-amber-700 tabular-nums">
                            {formatNumber(i.open_tickets)}
                          </TableCell>

                          <TableCell className="text-right font-semibold text-blue-700 tabular-nums">
                            {i.avg_resolution_hours} hrs
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>

                <div className="mt-5 border-t border-slate-100 pt-4">
                  <p className="mb-3 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Tickets by Customer Segment
                  </p>

                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {supPayload.by_segment.map((s) => (
                      <div
                        key={s.segment}
                        className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-3 text-xs"
                      >
                        <span className="flex min-w-0 items-center gap-2 text-slate-700">
                          <span
                            className="h-2.5 w-2.5 shrink-0 rounded-full"
                            style={{
                              backgroundColor: SEGMENT_COLORS[s.segment],
                            }}
                          />
                          <span className="truncate font-medium">
                            Seg {s.segment}
                          </span>
                        </span>

                        <span className="shrink-0 font-semibold tabular-nums text-slate-800">
                          {formatNumber(s.total_tickets)} · {s.avg_resolution_hours}h
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </ChartCard>
            </div>
          </section>
        </TabsContent>
      </Tabs>

      <div className="border-t border-slate-200 pt-4">
        <p className="text-xs text-slate-400">
          Customer experience · Reviews & Support · goAt Audio Analytics
        </p>
      </div>
    </div>
  )
}
