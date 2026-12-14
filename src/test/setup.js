import '@testing-library/jest-dom/vitest'
import { afterAll, afterEach, beforeAll, vi } from 'vitest'
import { cleanup } from '@testing-library/react'
import { setupServer } from 'msw/node'
import { http, HttpResponse } from 'msw'
import { transferableAbortController } from 'node:util'
import { handlers, resetMockState } from '../mocks/handlers'
import { useApp } from '../lib/store'
import { queryClient } from '../lib/api'
import '../i18n'
export const server = setupServer(http.get('*/connectivity.txt', () => HttpResponse.text('Connected')), ...handlers)
beforeAll(() => {
  server.listen({ onUnhandledRequest: 'error' })
  const fetchWithMsw = globalThis.fetch
  globalThis.fetch = (input, options) => {
    let init = options
    if (options?.signal) {
      // JSDOM signals are a different realm from Node fetch's AbortSignal.
      // Bridge cancellation to a native controller, preserving timeout behavior.
      const controller = transferableAbortController()
      if (options.signal.aborted) controller.abort()
      else options.signal.addEventListener('abort', () => controller.abort(), { once: true })
      init = { ...options, signal: controller.signal }
    }
    return fetchWithMsw(
      typeof input === 'string' && input.startsWith('/')
        ? new URL(input, window.location.origin).href
        : input,
      init,
    )
  }
  window.scrollTo = vi.fn()
  HTMLDialogElement.prototype.showModal = function () {
    this.setAttribute('open', '')
  }
  HTMLDialogElement.prototype.close = function () {
    this.removeAttribute('open')
  }
})
afterEach(() => {
  cleanup()
  server.resetHandlers()
  resetMockState()
  queryClient.clear()
  useApp.getState().reset()
  sessionStorage.clear()
  localStorage.clear()
  vi.restoreAllMocks()
})
afterAll(() => server.close())
