
import React, { useEffect, useState } from 'react'
import { Sidebar } from '@/components/layout/Sidebar'
import { TopBar } from '@/components/layout/TopBar'

export function AppShell({
  health,
  filters,
  filterOptions,
  onChangeFilter,
  onResetFilters,
  children,
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('goat-theme') || 'light'
  })

  useEffect(() => {
    localStorage.setItem('goat-theme', theme)
  }, [theme])

  const toggleTheme = () => {
    setTheme((current) => current === 'light' ? 'dark' : 'light')
  }

  return (
    <div
      className={`${theme === 'dark' ? 'dark' : ''} min-h-screen flex`}
      style={{
        backgroundColor: theme === 'dark' ? '#0B1120' : '#F8FAFC',
        color: theme === 'dark' ? '#F1F5F9' : '#0F172A',
      }}
    >
      <Sidebar
        health={health}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        <TopBar
          filters={filters}
          filterOptions={filterOptions}
          onChangeFilter={onChangeFilter}
          onResetFilters={onResetFilters}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          theme={theme}
          onToggleTheme={toggleTheme}
        />

        <main
          className="flex-1 px-4 sm:px-6 lg:px-8 py-6 max-w-[1520px] w-full mx-auto"
        >
          {children}
        </main>
      </div>
    </div>
  )
}
