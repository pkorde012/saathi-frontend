import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClient } from './lib/api'
import './i18n'
import i18n from './i18n'
import './index.css'
import App from './App.jsx'

async function start() {
  document.documentElement.lang = i18n.language
  const { worker } = await import('./mocks/browser')
  await worker.start({
    quiet: true,
    serviceWorker: {
      url: import.meta.env.PROD ? '/sw.js' : '/mockServiceWorker.js',
    },
    onUnhandledRequest: 'bypass',
  })
  if (import.meta.env.PROD) {
    const registration = await navigator.serviceWorker.getRegistration()
    registration?.addEventListener('updatefound', () => {
      registration.installing?.addEventListener('statechange', () => {
        if (registration.waiting && navigator.serviceWorker.controller)
          window.dispatchEvent(new Event('saathi-update'))
      })
    })
  }
  createRoot(document.getElementById('root')).render(
    <StrictMode>
      <QueryClientProvider client={queryClient}>
        <BrowserRouter
          future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
        >
          <App />
        </BrowserRouter>
      </QueryClientProvider>
    </StrictMode>,
  )
}
start().catch(() => {
  // A useful recovery screen if Service Workers are blocked or unsupported.
  const root = document.getElementById('root')
  const message = document.createElement('div')
  message.className = 'mx-auto max-w-xl p-8'
  const heading = document.createElement('h1')
  heading.textContent = 'Saathi needs a browser with Service Workers enabled.'
  heading.className = 'page-title'
  const detail = document.createElement('p')
  detail.textContent =
    'Open this app on localhost or HTTPS. Allow Service Workers, then reload to use the interactive demo.'
  detail.className = 'my-6'
  const button = document.createElement('button')
  button.textContent = 'Reload'
  button.className = 'btn-primary'
  button.onclick = () => window.location.reload()
  message.append(heading, detail, button)
  root.replaceChildren(message)
})
