import { QueryClient } from '@tanstack/react-query'
import { useApp } from './store'
import { isConnected } from './connection'
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: false, refetchOnWindowFocus: false, staleTime: 30_000 },
    mutations: { retry: false },
  },
})
export class ApiError extends Error {
  constructor(payload, status) {
    super(payload.message_key || 'errors.internal')
    Object.assign(this, payload, { status })
  }
}
export async function api(path, options = {}) {
  if (typeof navigator !== 'undefined' && !isConnected())
    throw new ApiError(
      { error_code: 'network', message_key: 'errors.network', retryable: true },
      0,
    )
  const session = useApp.getState().session
  let response
  try {
    response = await fetch(`/v1${path}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(session ? { Authorization: `Bearer ${session.token}` } : {}),
        ...options.headers,
      },
      body: options.body ? JSON.stringify(options.body) : undefined,
      cache: 'no-store',
    })
  } catch {
    throw new ApiError(
      { error_code: 'network', message_key: 'errors.network', retryable: true },
      0,
    )
  }
  const data = await response.json()
  if (!response.ok) {
    if (response.status === 401) {
      useApp.getState().reset({ key: 'sessionExpired' })
      queryClient.clear()
    }
    throw new ApiError(data, response.status)
  }
  return data
}
export function postTask(kind, body, key = crypto.randomUUID()) {
  return api(`/tasks/${kind}`, {
    method: 'POST',
    body,
    headers: { 'Idempotency-Key': key },
  })
}
export async function clearSession() {
  let result = null
  try {
    if (useApp.getState().session) result = await api('/sessions/current', { method: 'DELETE' })
  } catch (error) {
    if (error.error_code !== 'network') throw error
    // Offline clearing removes device data without claiming remote confirmation.
  }
  await queryClient.cancelQueries()
  queryClient.clear()
  useApp
    .getState()
    .reset({ key: 'sessionCleared', reference: result?.deletion_job_id })
  return result
}
