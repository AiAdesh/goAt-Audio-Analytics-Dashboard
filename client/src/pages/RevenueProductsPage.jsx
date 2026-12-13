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
import { Award, Headphones, PackageCheck, Star } from 'lucide-react'
import { api } from '@/api/client'
import { ChartCard } from '@/components/common/ChartCard'
import { ErrorState } from '@/components/common/ErrorState'
import { KpiCard } from '@/components/common/KpiCard'
import { LoadingState } from '@/components/common/LoadingState'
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
  if (error) return <ErrorState message={error} onRetry={() => setRefreshTick((t) => t + 1)} />
  if (!data) return null

  const products = data.products || []
  const topProduct = products[0]
  const totalRevenue = products.reduce((sum, p) => sum + p.total_revenue, 0)
  const totalUnits = products.reduce((sum, p) => sum + p.units_sold, 0)
  const weightedRatingNumerator = products.reduce(
    (sum, p) => sum + p.average_rating * p.review_count,
    0,
  )
  const totalReviews = products.reduce((sum, p) => sum + p.review_count, 0)
  const catalogRating =
    totalReviews > 0 ? (weightedRatingNumerator / totalReviews).toFixed(2) : '0.00'

  return (
    <div className="space-y-6">
      {/* KPI Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          title="Catalog Revenue"
          value={formatINRCompact(totalRevenue)}
          subtitle={`Across ${products.length} audio product lines`}
          icon={Headphones}
          accent="blue"
        />
        <KpiCard
          title="Top Revenue SKU"
          value={topProduct ? topProduct.product_name : '—'}
          subtitle={
            topProduct
              ? `${formatINRCompact(topProduct.total_revenue)} (${formatPercent(topProduct.revenue_share_pct)})`
              : ''
          }
          icon={Award}
          accent="teal"
        />
        <KpiCard
          title="Total Units Sold"
          value={formatNumber(totalUnits)}
          subtitle={`${formatNumber(products.reduce((s, p) => s + p.total_orders, 0))} total orders`}
          icon={PackageCheck}
          accent="indigo"
        />
        <KpiCard
          title="Weighted Catalog Rating"
          value={`${catalogRating} / 5.0 ★`}
          subtitle={`${formatNumber(totalReviews)} verified SKU reviews`}
          icon={Star}
          accent="amber"
        />
      </div>

      {/* Product Revenue & Monthly Mix */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <ChartCard
          title="Revenue by Product Line (INR ₹)"
          subtitle="Total realized order revenue across goAt Audio catalog"
        >
          <div className="h-72 w-full">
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
                  tick={{ fill: '#0F172A', fontSize: 11, fontWeight: 500 }}
                  axisLine={false}
                  tickLine={false}
                  width={136}
                />
                <Tooltip
                  contentStyle={CHART_TOOLTIP_STYLE}
                  formatter={(val) => [formatINR(val), 'Revenue']}
                />
                <Bar dataKey="total_revenue" radius={[0, 6, 6, 0]} barSize={22}>
                  {products.map((entry, idx) => (
                    <Cell
                      key={entry.product_id}
                      fill={ENTERPRISE_CHART_COLORS[idx % ENTERPRISE_CHART_COLORS.length]}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        <ChartCard
          title="Monthly Revenue Mix by Product"
          subtitle="24-month SKU contribution trajectory"
        >
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={data.monthly_product_revenue}
                margin={{ top: 10, right: 12, left: 4, bottom: 0 }}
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
                    ENTERPRISE_CHART_COLORS[idx % ENTERPRISE_CHART_COLORS.length]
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

      {/* Units Sold vs Orders + Detailed Product Table */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <ChartCard
          title="Order & Unit Demand by SKU"
          subtitle="Comparison of order count vs total units shipped"
        >
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={products}
                margin={{ top: 8, right: 12, left: 0, bottom: 10 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke={CHART_GRID_COLOR} />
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

        <ChartCard
          title="SKU Performance Ledger"
          subtitle="Unit pricing, volume, revenue share, and average review rating"
          className="lg:col-span-2"
        >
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
                  <TableCell className="font-mono-num text-xs text-slate-500">
                    {p.product_id}
                  </TableCell>
                  <TableCell className="font-semibold text-[#0F172A]">
                    {p.product_name}
                  </TableCell>
                  <TableCell className="text-right font-mono-num">
                    {formatINR(p.unit_price)}
                  </TableCell>
                  <TableCell className="text-right font-mono-num">
                    {formatNumber(p.total_orders)}
                  </TableCell>
                  <TableCell className="text-right font-mono-num">
                    {formatNumber(p.units_sold)}
                  </TableCell>
                  <TableCell className="text-right font-mono-num font-semibold text-blue-700">
                    {formatINRCompact(p.total_revenue)}
                  </TableCell>
                  <TableCell className="text-right font-mono-num">
                    {formatPercent(p.revenue_share_pct)}
                  </TableCell>
                  <TableCell className="text-right font-mono-num">
                    <span className="inline-flex items-center gap-1 font-semibold text-[#0F172A]">
                      <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                      {p.average_rating}
                    </span>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </ChartCard>
      </div>
    </div>
  )
}
