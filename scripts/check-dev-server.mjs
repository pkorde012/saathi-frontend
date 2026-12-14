// Exercise real HTTP responses, including IPv6, to catch a different service
// answering localhost with an HTML fallback for a JavaScript module.
const port = process.env.SAATHI_DEV_PORT || '5174'
const origins = [
  `http://localhost:${port}`,
  `http://127.0.0.1:${port}`,
  `http://[::1]:${port}`,
]
let failed = false
for (const origin of origins) {
  try {
    for (const path of ['/src/main.jsx', '/@vite/client']) {
      const response = await fetch(`${origin}${path}`, {
        signal: AbortSignal.timeout(5000),
        redirect: 'error',
      })
      const type = response.headers.get('content-type') || ''
      const body = await response.text()
      if (!response.ok || !/javascript/i.test(type) || /^\s*</.test(body)) {
        throw new Error(`${path}: HTTP ${response.status}, Content-Type ${type}`)
      }
    }
    console.log(`PASS ${origin}: entry module and Vite client are JavaScript`)
  } catch (error) {
    failed = true
    console.error(`FAIL ${origin}: ${error.message}`)
  }
}
if (failed) process.exitCode = 1
