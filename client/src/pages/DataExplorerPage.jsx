
import React, { useEffect, useState } from 'react'
import {
  ChevronLeft,
  ChevronRight,
  Download,
  Search,
  Database,
  Filter,
  Layers,
  Users,
  ArrowUpDown,
  FileSpreadsheet,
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

function escapeCsvCell(val) {
  const str = String(val ?? '')
  return /[",\n]/.test(str) ? `"${str.replace(/"/g, '""')}"` : str
}

function SectionLabel({ eyebrow, title, description }) {
  return (
    <div className="mb-4">
      {eyebrow && (
        <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.16em] text-blue-600">
          {eyebrow}
        </p>
      )}
      <h2 className="text-base font-bold tracking-tight text-slate-900">
        {title}
      </h2>
      {description && (
        <p className="mt-1 text-sm text-slate-500">{description}</p>
      )}
    </div>
  )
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

  const totalCustomers = data ? formatNumber(data.total) : '—'
  const pageLabel = data ? `${data.page} / ${data.total_pages}` : '—'

  return (
    <div className="space-y-7">

      {/* Page introduction */}
      <section className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-7">
        <div className="pointer-events-none absolute -right-10 -top-16 h-56 w-56 rounded-full bg-blue-50 blur-3xl" />

        <div className="relative flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
          <div className="max-w-2xl">
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50 px-3 py-1 text-[11px] font-semibold text-blue-700">
              <Database className="h-3.5 w-3.5" />
              CUSTOMER DATABASE
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Customer Data Explorer
            </h1>

            <p className="mt-2 max-w-xl text-sm leading-6 text-slate-500">
              Explore customer records, analyze purchasing behaviour, and
              inspect individual customer profiles using the unified data
              explorer.
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-100 text-blue-700">
              <Users className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                Matching records
              </p>
              <p className="text-xl font-bold tabular-nums text-slate-900">
                {totalCustomers}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Summary cards */}
      <section>
        <SectionLabel
          eyebrow="Database snapshot"
          title="Explorer overview"
          description="A summary of your current customer query and pagination."
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <KpiCard
            title="Matching Customers"
            value={totalCustomers}
            subtitle="Live filtered customer count"
            icon={Users}
            accent="blue"
          />

          <KpiCard
            title="Active City Scope"
            value={filters.city === 'all' ? 'All Cities' : filters.city}
            subtitle="Global dashboard filter"
            icon={Filter}
            accent="teal"
          />

          <KpiCard
            title="Active Segment"
            value={
              filters.segment === 'all'
                ? 'All Segments'
                : `Segment ${filters.segment}`
            }
            subtitle="K-Means cluster filter"
            icon={Layers}
            accent="indigo"
          />

          <KpiCard
            title="Current Page"
            value={pageLabel}
            subtitle={`${pageSize} records per page`}
            icon={Database}
            accent="slate"
          />
        </div>
      </section>

      {/* Customer ledger */}
      <section>
        <div className="mb-4 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <SectionLabel
              eyebrow="Customer records"
              title="Customer intelligence ledger"
              description="Search, filter, sort, and explore individual customer profiles."
            />
          </div>

          <div className="mb-4 flex items-center gap-2 text-xs text-slate-400">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            Live database connection
          </div>
        </div>

        <ChartCard
          title="Customer directory"
          subtitle="Select any row to open the customer's 360° profile."
          action={
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative w-full sm:w-52">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <Input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search customer or city..."
                  className="h-9 rounded-lg border-slate-200 bg-white pl-9 text-xs"
                />
              </div>

              <Select
                value={spendingGroup}
                onValueChange={setSpendingGroup}
              >
                <SelectTrigger className="h-9 w-[145px] rounded-lg border-slate-200 text-xs">
                  <SelectValue placeholder="Spending group" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Spend Tiers</SelectItem>
                  <SelectItem value="High Spending">High Spending</SelectItem>
                  <SelectItem value="Low Spending">Low Spending</SelectItem>
                </SelectContent>
              </Select>

              <Select value={sortValue} onValueChange={setSortValue}>
                <SelectTrigger className="h-9 w-[165px] rounded-lg border-slate-200 text-xs">
                  <ArrowUpDown className="mr-2 h-3.5 w-3.5 text-slate-400" />
                  <SelectValue placeholder="Sort customers" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="total_revenue:desc">Revenue: High → Low</SelectItem>
                  <SelectItem value="total_revenue:asc">Revenue: Low → High</SelectItem>
                  <SelectItem value="total_orders:desc">Orders: High → Low</SelectItem>
                  <SelectItem value="average_order_value:desc">AOV: High → Low</SelectItem>
                  <SelectItem value="total_spent:desc">Profile Spend: High → Low</SelectItem>
                  <SelectItem value="customer_id:asc">Customer ID: Ascending</SelectItem>
                </SelectContent>
              </Select>

              <Button
                variant="outline"
                size="sm"
                className="h-9 rounded-lg border-slate-200 px-3 text-xs"
                onClick={handleExportCsv}
                disabled={exporting || !data?.total}
              >
                <Download className="mr-1.5 h-3.5 w-3.5 text-blue-600" />
                {exporting ? 'Exporting...' : 'Export CSV'}
              </Button>
            </div>
          }
        >
          {/* Active filter summary */}
          <div className="mb-4 flex flex-wrap items-center gap-2 border-b border-slate-100 pb-4">
            <span className="mr-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Current scope
            </span>

            <Badge variant="secondary" className="rounded-md bg-slate-100 text-slate-600">
              City: {filters.city === 'all' ? 'All' : filters.city}
            </Badge>

            <Badge variant="secondary" className="rounded-md bg-slate-100 text-slate-600">
              Segment: {filters.segment === 'all' ? 'All' : filters.segment}
            </Badge>

            <Badge variant="secondary" className="rounded-md bg-slate-100 text-slate-600">
              {spendingGroup === 'all' ? 'All Spending Groups' : spendingGroup}
            </Badge>

            {debouncedSearch && (
              <Badge variant="secondary" className="rounded-md bg-blue-50 text-blue-700">
                Search: {debouncedSearch}
              </Badge>
            )}
          </div>

          {error ? (
            <ErrorState
              message={error}
              onRetry={() => setRefreshTick((t) => t + 1)}
            />
          ) : loading ? (
            <div className="space-y-3 py-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <Skeleton key={i} className="h-12 w-full rounded-lg" />
              ))}
            </div>
          ) : data?.items?.length === 0 ? (
            <EmptyState
              title="No matching customer records"
              description="Try changing your search, spending group, or global city and segment filters."
            />
          ) : (
            <>
              <div className="overflow-x-auto rounded-xl border border-slate-200">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-slate-50 hover:bg-slate-50">
                      <TableHead className="whitespace-nowrap text-[10px] font-bold uppercase tracking-wider text-slate-500">
                        Customer ID
                      </TableHead>
                      <TableHead className="whitespace-nowrap text-[10px] font-bold uppercase tracking-wider text-slate-500">
                        City
                      </TableHead>
                      <TableHead className="whitespace-nowrap text-right text-[10px] font-bold uppercase tracking-wider text-slate-500">
                        Age
                      </TableHead>
                      <TableHead className="whitespace-nowrap text-[10px] font-bold uppercase tracking-wider text-slate-500">
                        K-Means Segment
                      </TableHead>
                      <TableHead className="whitespace-nowrap text-[10px] font-bold uppercase tracking-wider text-slate-500">
                        Spend Tier
                      </TableHead>
                      <TableHead className="whitespace-nowrap text-right text-[10px] font-bold uppercase tracking-wider text-slate-500">
                        Orders
                      </TableHead>
                      <TableHead className="whitespace-nowrap text-right text-[10px] font-bold uppercase tracking-wider text-slate-500">
                        Order Revenue
                      </TableHead>
                      <TableHead className="whitespace-nowrap text-right text-[10px] font-bold uppercase tracking-wider text-slate-500">
                        AOV
                      </TableHead>
                    </TableRow>
                  </TableHeader>

                  <TableBody>
                    {data?.items?.map((c) => (
                      <TableRow
                        key={c.customer_id}
                        onClick={() => setSelectedCustomerId(c.customer_id)}
                        className="cursor-pointer transition-colors hover:bg-blue-50/60"
                      >
                        <TableCell className="whitespace-nowrap font-mono text-xs font-bold text-blue-700">
                          #{c.customer_id}
                        </TableCell>

                        <TableCell className="whitespace-nowrap text-sm font-medium text-slate-800">
                          {c.city}
                        </TableCell>

                        <TableCell className="text-right font-mono text-xs text-slate-600">
                          {c.age}
                        </TableCell>

                        <TableCell className="whitespace-nowrap">
                          <span
                            className={`inline-flex items-center rounded-full border px-2.5 py-1 text-[10px] font-semibold ${
                              SEGMENT_BADGE_CLASSES[c.segment] || ''
                            }`}
                          >
                            Seg {c.segment}: {c.segment_name}
                          </span>
                        </TableCell>

                        <TableCell className="whitespace-nowrap">
                          <Badge
                            variant={
                              c.spending_group === 'High Spending'
                                ? 'default'
                                : 'secondary'
                            }
                            className="rounded-md text-[10px]"
                          >
                            {c.spending_group}
                          </Badge>
                        </TableCell>

                        <TableCell className="text-right font-mono text-xs text-slate-600">
                          {formatNumber(c.total_orders)}
                        </TableCell>

                        <TableCell className="whitespace-nowrap text-right font-mono text-xs font-bold text-slate-900">
                          {formatINR(c.total_revenue)}
                        </TableCell>

                        <TableCell className="whitespace-nowrap text-right font-mono text-xs text-slate-600">
                          {formatINR(c.average_order_value)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              {/* Pagination */}
              {data && (
                <div className="mt-5 flex flex-col justify-between gap-4 border-t border-slate-100 pt-4 sm:flex-row sm:items-center">
                  <div className="flex flex-wrap items-center gap-3">
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <FileSpreadsheet className="h-4 w-4 text-slate-400" />
                      <span>
                        Showing page <strong className="text-slate-800">{data.page}</strong> of{' '}
                        <strong className="text-slate-800">{data.total_pages}</strong>
                      </span>
                    </div>

                    <span className="text-xs text-slate-400">
                      {formatNumber(data.total)} total customers
                    </span>

                    <Select
                      value={String(pageSize)}
                      onValueChange={(v) => setPageSize(Number(v))}
                    >
                      <SelectTrigger className="h-8 w-[110px] rounded-lg text-xs">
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
                      className="h-9 rounded-lg border-slate-200"
                      disabled={page <= 1}
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                    >
                      <ChevronLeft className="mr-1 h-4 w-4" />
                      Previous
                    </Button>

                    <Button
                      variant="outline"
                      size="sm"
                      className="h-9 rounded-lg border-slate-200"
                      disabled={page >= data.total_pages}
                      onClick={() =>
                        setPage((p) => Math.min(data.total_pages, p + 1))
                      }
                    >
                      Next
                      <ChevronRight className="ml-1 h-4 w-4" />
                    </Button>
                  </div>
                </div>
              )}
            </>
          )}
        </ChartCard>
      </section>

      <CustomerDrawer
        customerId={selectedCustomerId}
        onClose={() => setSelectedCustomerId(null)}
      />
    </div>
  )
}
