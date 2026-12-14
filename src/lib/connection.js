// navigator.onLine can report a connected LAN even when requests cannot reach
// the site. A tiny uncached static probe verifies connectivity without any data.
let reachable = true
let controller = null
let timer = null
const listeners = new Set()
function notify() { listeners.forEach((listener) => listener()) }
export function isConnected() { return navigator.onLine && reachable }
async function probe() {
  controller?.abort()
  if (!navigator.onLine) { reachable = false; notify(); return }
  const current = new AbortController()
  controller = current
  const timeout = setTimeout(() => current.abort(), 4000)
  try {
    const response = await fetch('/connectivity.txt', { cache: 'no-store', credentials: 'omit', signal: current.signal })
    if (controller === current) { reachable = response.ok; notify() }
  } catch {
    if (controller === current) { reachable = false; notify() }
  } finally { clearTimeout(timeout) }
}
function refresh() { if (document.visibilityState !== 'hidden') void probe() }
export function subscribeConnection(listener) {
  listeners.add(listener)
  if (listeners.size === 1) {
    window.addEventListener('online', refresh)
    window.addEventListener('offline', refresh)
    document.addEventListener('visibilitychange', refresh)
    timer = setInterval(refresh, 30000)
    void probe()
  }
  return () => {
    listeners.delete(listener)
    if (!listeners.size) {
      window.removeEventListener('online', refresh)
      window.removeEventListener('offline', refresh)
      document.removeEventListener('visibilitychange', refresh)
      clearInterval(timer)
      controller?.abort()
      controller = null
    }
  }
}
