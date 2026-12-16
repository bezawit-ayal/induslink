export async function api(path, options = {}) {
  const token = localStorage.getItem('bdsez-token')
  const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) }
  if (token) headers.Authorization = `Bearer ${token}`

  const response = await fetch(path.startsWith('/api') ? path : `/api${path}`, {
    ...options,
    headers,
    body: options.body && typeof options.body !== 'string'
      ? JSON.stringify(options.body)
      : options.body,
  })

  const payload = response.status === 204 ? null : await response.json().catch(() => ({}))
  if (!response.ok) throw new Error(payload?.message || 'The request could not be completed.')
  return payload
}

export const sectors = [
  'Agro-Processing',
  'Textiles & Apparel',
  'Leather Manufacturing',
  'Electrical Manufacturing',
]

export const sectorMeta = {
  'Agro-Processing': {
    image: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1100&q=85',
    icon: 'leaf',
  },
  'Textiles & Apparel': {
    image: 'https://images.unsplash.com/photo-1512436991641-6745cdb1723f?auto=format&fit=crop&w=1100&q=85',
    icon: 'shirt',
  },
  'Leather Manufacturing': {
    image: 'https://images.unsplash.com/photo-1520639888713-7851133b1ed0?auto=format&fit=crop&w=1100&q=85',
    icon: 'briefcase',
  },
  'Electrical Manufacturing': {
    image: 'https://images.unsplash.com/photo-1581092160562-40aa08e78837?auto=format&fit=crop&w=1100&q=85',
    icon: 'zap',
  },
}
