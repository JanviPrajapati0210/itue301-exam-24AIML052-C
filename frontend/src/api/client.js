const baseUrl = (import.meta.env.VITE_API_URL || 'http://localhost:3000/api/v1').replace(/\/$/, '')

export async function request(path, { token, body, method = 'GET', signal } = {}) {
  const headers = { Accept: 'application/json' }
  if (token) headers.Authorization = `Bearer ${token}`
  if (body) headers['Content-Type'] = 'application/json'

  const response = await fetch(`${baseUrl}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
    signal,
  })
  const payload = await response.json()
  if (!response.ok) {
    const error = new Error(payload.message || 'The request failed.')
    error.status = response.status
    throw error
  }
  return payload
}
