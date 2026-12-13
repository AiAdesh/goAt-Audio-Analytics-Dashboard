import React, { useEffect, useState } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { api } from '@/api/client'
import { AppShell } from '@/components/layout/AppShell'
import { CustomerAnalyticsPage } from '@/pages/CustomerAnalyticsPage'
import { DataExplorerPage } from '@/pages/DataExplorerPage'
import { DriftMonitoringPage } from '@/pages/DriftMonitoringPage'
import { ExecutiveOverviewPage } from '@/pages/ExecutiveOverviewPage'
import { RevenueProductsPage } from '@/pages/RevenueProductsPage'
import { ReviewsSupportPage } from '@/pages/ReviewsSupportPage'
import { SegmentationPage } from '@/pages/SegmentationPage'

export function App() {
  const [filters, setFilters] = useState({ city: 'all', segment: 'all' })
  const [filterOptions, setFilterOptions] = useState({ cities: [], segments: [] })
  const [health, setHealth] = useState(null)

  useEffect(() => {
    const controller = new AbortController()
    api
      .getHealth({ signal: controller.signal })
      .then(setHealth)
      .catch(() => setHealth(null))
    api
      .getOverview({}, { signal: controller.signal })
      .then((res) => {
        if (res?.filters) setFilterOptions(res.filters)
      })
      .catch(() => {})

    return () => controller.abort()
  }, [])

  const handleChangeFilter = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }))
  }

  const handleResetFilters = () => {
    setFilters({ city: 'all', segment: 'all' })
  }

  return (
    <BrowserRouter>
      <AppShell
        health={health}
        filters={filters}
        filterOptions={filterOptions}
        onChangeFilter={handleChangeFilter}
        onResetFilters={handleResetFilters}
      >
        <Routes>
          <Route path="/" element={<ExecutiveOverviewPage filters={filters} />} />
          <Route
            path="/customer-analytics"
            element={<CustomerAnalyticsPage filters={filters} />}
          />
          <Route
            path="/segmentation"
            element={<SegmentationPage filters={filters} />}
          />
          <Route
            path="/products"
            element={<RevenueProductsPage filters={filters} />}
          />
          <Route
            path="/reviews-support"
            element={<ReviewsSupportPage filters={filters} />}
          />
          <Route
            path="/drift"
            element={<DriftMonitoringPage filters={filters} />}
          />
          <Route
            path="/explorer"
            element={<DataExplorerPage filters={filters} />}
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AppShell>
    </BrowserRouter>
  )
}

export default App
