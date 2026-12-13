import React, { useEffect, useState } from 'react'
import {
  ChevronLeft,
  ChevronRight,
  Download,
  Search,
} from 'lucide-react'
import { api } from '@/api/client'
import { ChartCard } from '@/components/common/ChartCard'
import { EmptyState } from '@/components/common/EmptyState'
import { ErrorState } from '@/components/common/ErrorState'
import { KpiCard } from '@/components/common/KpiCard'
import { CustomerDrawer } from '@/components/customers/CustomerDrawer'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  SEGMENT_BADGE_CLASSES,
  formatINR,
  formatNumber,
} from '@/utils/formatters'
import { Database, Filter, Layers, Users } from 'lucide-react'

function escapeCsvCell(val) {
  const str = String(val ?? '')
  return /[",\n]/.test(str) ? `"${str.replace(/"/g, '""')}"` : str
}

export function DataExplorerPage({ filters }) {
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(15)
  const [search, setSearch] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [spendingGroup, setSpendingGroup] = useState('all')
  const [sortValue, setSortValue] = useState('total_revenue:desc')
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [exporting, setExporting] = useState(false)
  const [error, setError] = useState(null)
  const [refreshTick, setRefreshTick] = useState(0)
  const [selectedCustomerId, setSelectedCustomerId] = useState(null)

  const [sortBy, sortDir] = sortValue.split(':')

  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedSearch(search)
      setPage(1)
    }, 250)
    return () => clearTimeout(t)
  }, [search])

  useEffect(() => {
    setPage(1)
  }, [filters.city, filters.segment, spendingGroup, sortValue, pageSize])

  useEffect(() => {
    const controller = new AbortController()
    setLoading(true)
    setError(null)

    api
      .getCustomers(
        {
          page,
          page_size: pageSize,
          city: filters.city,
          segment: filters.segment,
          spending_group: spendingGroup,
          search: debouncedSearch,
          sort_by: sortBy,
          sort_dir: sortDir,
        },
        { signal: controller.signal },
      )
      .then(setData)
      .catch((err) => {
        if (err.name !== 'AbortError') setError(err.message)
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })

    return () => controller.abort()
  }, [
    page,
    pageSize,
    filters.city,
    filters.segment,
    spendingGroup,
    debouncedSearch,
    sortBy,
    sortDir,
    refreshTick,
  ])

  const handleExportCsv = async () => {
    try {
      setExporting(true)
      const exportRes = await api.getCustomers({
        page: 1,
        page_size: 100,
        city: filters.city,
        segment: filters.segment,
        spending_group: spendingGroup,
        search: debouncedSearch,
        sort_by: sortBy,
        sort_dir: sortDir,
      })
      const headers = [
        'customer_id',
        'age',
        'city',
        'segment',
        'segment_name',
        'spending_group',
        'total_spent',
        'total_orders',
        'total_revenue',
        'average_order_value',
        'total_quantity',
      ]
      const rows = (exportRes.items || []).map((row) =>
        headers.map((h) => escapeCsvCell(row[h])).join(','),
      )
      const csv = [headers.join(','), ...rows].join('\n')
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', 'goat_audio_customers_export.csv')
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      URL.revokeObjectURL(url)
    } finally {
      setExporting(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* Quick Explorer Summary */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          title="Matching Customers"
          value={data ? formatNumber(data.total) : '—'}
          subtitle="Live filtered ledger count"
          icon={Users}
          accent="blue"
        />
        <KpiCard
          title="Active City Scope"
          value={filters.city === 'all' ? 'All Cities' : filters.city}
          subtitle="Global header filter"
          icon={Filter}
          accent="teal"
        />
        <KpiCard
          title="Active Segment Scope"
          value={filters.segment === 'all' ? 'All Segments' : `Segment ${filters.segment}`}
          subtitle="K-Means cluster filter"
          icon={Layers}
          accent="indigo"
        />
        <KpiCard
          title="Page View"
          value={data ? `${data.page} / ${data.total_pages}` : '—'}
          subtitle={`${pageSize} rows per page`}
          icon={Database}
          accent="slate"
        />
      </div>

      <ChartCard
        title="Customer Intelligence Ledger"
        subtitle="Click any customer row to inspect 360° orders, product reviews, and support tickets"
        action={
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
              <Input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search ID or city..."
                className="h-8 w-44 sm:w-52 pl-8 text-xs"
              />
            </div>

            <Select value={spendingGroup} onValueChange={setSpendingGroup}>
              <SelectTrigger className="w-[140px] h-8" aria-label="Filter by spending group">
                <SelectValue placeholder="All Spend Tiers" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Spend Tiers</SelectItem>
                <SelectItem value="High Spending">High Spending</SelectItem>
                <SelectItem value="Low Spending">Low Spending</SelectItem>
              </SelectContent>
            </Select>

            <Select value={sortValue} onValueChange={setSortValue}>
              <SelectTrigger className="w-[165px] h-8" aria-label="Sort customers">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="total_revenue:desc">Revenue: High → Low</SelectItem>
                <SelectItem value="total_revenue:asc">Revenue: Low → High</SelectItem>
                <SelectItem value="total_orders:desc">Orders: High → Low</SelectItem>
                <SelectItem value="average_order_value:desc">AOV: High → Low</SelectItem>
                <SelectItem value="total_spent:desc">Profile Spend: High → Low</SelectItem>
                <SelectItem value="customer_id:asc">Customer ID: Asc</SelectItem>
              </SelectContent>
            </Select>

            <Button
              variant="outline"
              size="sm"
              className="h-8"
              onClick={handleExportCsv}
              disabled={exporting || !data?.total}
            >
              <Download className="h-3.5 w-3.5 text-blue-600" />
              {exporting ? 'Exporting...' : 'Export CSV'}
            </Button>
          </div>
        }
      >
        {error ? (
          <ErrorState message={error} onRetry={() => setRefreshTick((t) => t + 1)} />
        ) : loading ? (
          <div className="space-y-2.5 py-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <Skeleton key={i} className="h-10 w-full" />
            ))}
          </div>
        ) : data?.items.length === 0 ? (
          <EmptyState
            title="No matching customer records"
            description="Adjust your search query, spend tier, or global city/segment filters."
          />
        ) : (
          <>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Customer ID</TableHead>
                  <TableHead>City</TableHead>
                  <TableHead className="text-right">Age</TableHead>
                  <TableHead>K-Means Segment</TableHead>
                  <TableHead>Spend Tier</TableHead>
                  <TableHead className="text-right">Orders</TableHead>
                  <TableHead className="text-right">Order Revenue</TableHead>
                  <TableHead className="text-right">AOV</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data?.items.map((c) => (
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
                      <Badge
                        variant={
                          c.spending_group === 'High Spending' ? 'default' : 'secondary'
                        }
                      >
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

            {data && (
              <div className="mt-4 pt-3.5 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500">
                <div className="flex items-center gap-3">
                  <span className="font-mono-num">
                    Showing page {data.page} of {data.total_pages} (
                    {formatNumber(data.total)} customers)
                  </span>
                  <Select
                    value={String(pageSize)}
                    onValueChange={(v) => setPageSize(Number(v))}
                  >
                    <SelectTrigger className="w-[100px] h-7 text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="15">15 / page</SelectItem>
                      <SelectItem value="25">25 / page</SelectItem>
                      <SelectItem value="50">50 / page</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-8"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                  >
                    <ChevronLeft className="h-3.5 w-3.5" />
                    Prev
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-8"
                    disabled={page >= data.total_pages}
                    onClick={() => setPage((p) => Math.min(data.total_pages, p + 1))}
                  >
                    Next
                    <ChevronRight className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            )}
          </>
        )}
      </ChartCard>

      <CustomerDrawer
        customerId={selectedCustomerId}
        onClose={() => setSelectedCustomerId(null)}
      />
    </div>
  )
}
