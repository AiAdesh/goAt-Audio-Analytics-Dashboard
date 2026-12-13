const API_BASE = import.meta.env.VITE_API_BASE_URL || '/api/v1'

async function request(path, params = {}, options = {}) {
  const url = new URL(`${API_BASE}${path}`, window.location.origin)
  Object.entries(params).forEach(([key, value]) => {
    if (value !== null && value !== undefined && value !== '' && value !== 'all') {
      url.searchParams.set(key, String(value))
    }
  })

  const response = await fetch(url.toString(), { signal: options.signal })
  if (!response.ok) {
    const detail = await response.text()
    throw new Error(`API ${response.status}: ${detail || response.statusText}`)
  }
  return response.json()
}

export const api = {
  getHealth: (options) => request('/health', {}, options),
  getOverview: (filters, options) => request('/overview', filters, options),
  getSegments: (filters, options) => request('/segments', filters, options),
  getCities: (filters, options) => request('/cities', filters, options),
  getProducts: (filters, options) => request('/products', filters, options),
  getReviews: (filters, options) => request('/reviews', filters, options),
  getSupport: (filters, options) => request('/support', filters, options),
  getDrift: (filters, options) => request('/drift', filters, options),
  getCustomers: (params, options) => request('/customers', params, options),
  getCustomerDetail: (customerId, options) => request(`/customers/${customerId}`, {}, options),
}
