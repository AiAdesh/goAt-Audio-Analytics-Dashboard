const inrFullFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
})

const inrDecimalFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

const intFormatter = new Intl.NumberFormat('en-IN')

export function formatINR(value, decimals = 0) {
  if (value === null || value === undefined || Number.isNaN(Number(value))) return '₹0'
  return decimals > 0
    ? inrDecimalFormatter.format(Number(value))
    : inrFullFormatter.format(Number(value))
}

export function formatINRCompact(value) {
  const num = Number(value) || 0
  const abs = Math.abs(num)
  if (abs >= 1e7) return `₹${(num / 1e7).toFixed(2)} Cr`
  if (abs >= 1e5) return `₹${(num / 1e5).toFixed(2)} L`
  if (abs >= 1e3) return `₹${(num / 1e3).toFixed(1)}K`
  return inrFullFormatter.format(num)
}

export function formatNumber(value) {
  if (value === null || value === undefined || Number.isNaN(Number(value))) return '0'
  return intFormatter.format(Number(value))
}

export function formatPercent(value, digits = 1) {
  if (value === null || value === undefined || Number.isNaN(Number(value))) return '0%'
  return `${Number(value).toFixed(digits)}%`
}

// Sophisticated Enterprise Blue & Navy Palette for Segments (0-3)
export const SEGMENT_COLORS = {
  0: '#1D4ED8', // Deep Royal Blue — Mature Value Buyers
  1: '#94A3B8', // Cool Slate — Light / Occasional Buyers
  2: '#0284C7', // Azure Blue — High-Frequency Loyalists
  3: '#4F46E5', // Enterprise Indigo — Young Audiophiles
}

export const SEGMENT_BADGE_CLASSES = {
  0: 'bg-blue-50 text-blue-800 border-blue-200',
  1: 'bg-slate-100 text-slate-700 border-slate-200',
  2: 'bg-sky-50 text-sky-800 border-sky-200',
  3: 'bg-indigo-50 text-indigo-800 border-indigo-200',
}

export const ENTERPRISE_CHART_COLORS = [
  '#1D4ED8', // Royal Blue
  '#0284C7', // Azure
  '#4F46E5', // Indigo
  '#3B82F6', // Bright Blue
  '#64748B', // Slate
]

export const CHART_GRID_COLOR = '#E2E8F0'
export const CHART_AXIS_COLOR = '#64748B'

export const CHART_TOOLTIP_STYLE = {
  backgroundColor: '#FFFFFF',
  border: '1px solid #E2E8F0',
  borderRadius: '10px',
  color: '#0F172A',
  fontSize: '12px',
  boxShadow: '0 10px 25px -5px rgba(15, 23, 42, 0.08), 0 4px 10px -6px rgba(15, 23, 42, 0.04)',
}
