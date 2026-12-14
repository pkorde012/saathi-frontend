import { useEffect, useState } from 'react'
import {
  Link,
  NavLink,
  Outlet,
  useLocation,
  useNavigate,
} from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useApp, SESSION_IDLE_MS } from '../lib/store'
import { clearSession, queryClient } from '../lib/api'
import { useOnline } from '../lib/hooks'
import { T, Icon, LanguageSwitch, Alert, ErrorMessage } from './ui'

export default function Layout() {
  const location = useLocation(),
    navigate = useNavigate()
  const { t } = useTranslation()
  const online = useOnline()
  const { session, notice, largeText, highContrast, setNotice } = useApp()
  const [clearError, setClearError] = useState(null),
    [clearing, setClearing] = useState(false)
  const [installPrompt, setInstallPrompt] = useState(null),
    [updateReady, setUpdateReady] = useState(false)
  useEffect(() => {
    document.documentElement.classList.toggle('large-text', largeText)
    document.documentElement.classList.toggle('high-contrast', highContrast)
  }, [largeText, highContrast])
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
    const main = document.getElementById('main-content')
    main?.focus({ preventScroll: true })
    document.title = `Saathi AI — ${t(location.pathname === '/' ? 'tagline' : location.pathname.startsWith('/document') ? 'document' : location.pathname.startsWith('/message') ? 'message' : location.pathname.startsWith('/ask') ? 'ask' : 'tagline')}`
  }, [location.pathname, t])
  useEffect(() => {
    const install = (e) => {
      e.preventDefault()
      setInstallPrompt(e)
    }
    const update = () => setUpdateReady(true)
    window.addEventListener('beforeinstallprompt', install)
    window.addEventListener('saathi-update', update)
    navigator.serviceWorker?.getRegistration().then((registration) => {
      if (registration?.waiting) setUpdateReady(true)
    })
    return () => {
      window.removeEventListener('beforeinstallprompt', install)
      window.removeEventListener('saathi-update', update)
    }
  }, [])
  useEffect(() => {
    let lastTouch = 0
    const touch = () => {
      const now = Date.now()
      if (now - lastTouch > 30000) {
        useApp.getState().touch()
        lastTouch = now
      }
    }
    const timer = setInterval(() => {
      const active = useApp.getState().session
      if (
        active &&
        (Date.now() - active.last_active >= SESSION_IDLE_MS ||
          Date.now() >= active.expires_at)
      ) {
        // Delete while the token is still available; always remove local references.
        clearSession()
          .catch(() => {
            queryClient.clear()
            useApp.getState().reset()
          })
          .finally(() => {
            useApp.getState().setNotice({ key: 'sessionExpired' })
            navigate('/')
          })
      }
    }, 10000)
    window.addEventListener('pointerdown', touch)
    window.addEventListener('keydown', touch)
    return () => {
      clearInterval(timer)
      window.removeEventListener('pointerdown', touch)
      window.removeEventListener('keydown', touch)
    }
  }, [navigate])
  async function clear() {
    setClearing(true)
    setClearError(null)
    try {
      await clearSession()
      navigate('/')
    } catch (error) {
      // Clear local data even when the mocked network is unavailable.
      if (error.error_code === 'network') {
        queryClient.clear()
        useApp.getState().reset({ key: 'sessionCleared' })
        navigate('/')
      } else setClearError(error)
    } finally {
      setClearing(false)
    }
  }
  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#main-content"
        className="fixed left-4 top-4 z-50 -translate-y-28 rounded-control bg-brand-900 px-5 py-3 text-white focus:translate-y-0"
      >
        <T k="skip" />
      </a>
      <header className="sticky top-0 z-40 shrink-0 border-b border-line bg-white shadow-soft">
        <div className="page-shell flex items-center justify-between gap-3 py-3">
          <Link
            to="/"
            className="flex min-h-12 items-center gap-3 rounded-control"
            aria-label="Saathi AI"
          >
            <span className="grid h-11 w-11 place-items-center rounded-xl bg-brand-700 text-white">
              <Icon name="leaf" size={29} />
            </span>
            <span>
              <span className="block text-xl font-semibold tracking-tight text-brand-900">
                saathi
                <span className="ml-1 font-normal text-brand-500">AI</span>
              </span>
              <span className="hidden text-xs text-muted md:block">
                <T k="tagline" />
              </span>
            </span>
          </Link>
          <nav
            aria-label={t('home')}
            className="ml-auto hidden items-center gap-2 pr-4 md:flex"
          >
            {[
              ['/', 'home'],
              ['/help', 'help'],
            ].map(([path, key]) => (
              <NavLink key={path} to={path} end className="nav-link">
                <T k={key} />
              </NavLink>
            ))}
          </nav>
          <LanguageSwitch compact />
        </div>
      </header>
      <div className="border-b border-line bg-brand-50/60">
        <div className="page-shell flex flex-wrap items-center justify-between gap-x-4 gap-y-1 py-2">
          <p className="text-xs leading-loose text-muted">
            <span className="mr-2 inline-block rounded bg-white px-2 font-semibold text-brand-700">
              <T k="demo" />
            </span>
            <T k="demoNote" />
          </p>
          {installPrompt && (
            <button
              className="text-link text-xs"
              onClick={async () => {
                await installPrompt.prompt()
                setInstallPrompt(null)
              }}
            >
              <T k="install" />
            </button>
          )}
        </div>
      </div>
      {!online && (
        <div className="page-shell mt-4">
          <Alert kind="warning">
            <T k="offline" />
          </Alert>
        </div>
      )}
      {updateReady && (
        <div className="page-shell mt-4">
          <Alert>
            <T k="update" />
            <button
              className="btn-secondary mt-2"
              onClick={() => {
                navigator.serviceWorker
                  .getRegistration()
                  .then((r) =>
                    r?.waiting?.postMessage({ type: 'SKIP_WAITING' }),
                  )
                window.location.reload()
              }}
            >
              <T k="reload" />
            </button>
          </Alert>
        </div>
      )}
      {notice && (
        <div className="page-shell mt-4">
          <Alert>
            <div className="flex items-start justify-between gap-4">
              <div>
                <T k={notice.key} />
                {notice.reference && (
                  <p className="mt-1 break-all text-xs">
                    <T k="deletionRef" />: {notice.reference}
                  </p>
                )}
              </div>
              <button
                className="btn-quiet -m-2"
                aria-label={t('close')}
                onClick={() => setNotice(null)}
              >
                <Icon name="close" size={18} />
              </button>
            </div>
          </Alert>
        </div>
      )}
      <main
        id="main-content"
        tabIndex={-1}
        className="min-w-0 flex-1 outline-none"
      >
        <Outlet />
      </main>
      <footer className="border-t border-line bg-white">
        <div className="page-shell py-8">
          <div className="flex flex-col justify-between gap-5 md:flex-row md:items-center">
            <div className="flex items-center gap-2 text-sm text-muted">
              <Icon name="leaf" size={19} />
              <span>
                Saathi AI <span className="mx-2">·</span>
                <T k="tagline" />
              </span>
            </div>
            <nav
              aria-label={t('help')}
              className="flex flex-wrap items-center gap-x-6"
            >
              {['privacy', 'help', 'accessibility'].map((key) => (
                <Link
                  key={key}
                  to={`/${key}`}
                  className="inline-flex min-h-12 items-center text-sm text-muted hover:text-brand-800"
                >
                  <T k={key} />
                </Link>
              ))}
              {session && (
                <button
                  disabled={clearing}
                  className="btn-quiet text-sm"
                  onClick={clear}
                >
                  <Icon name="trash" size={16} />
                  <T k="clear" />
                </button>
              )}
            </nav>
          </div>
          <div className="mt-4 flex flex-col justify-between gap-2 border-t border-line pt-5 text-xs leading-relaxed text-muted sm:flex-row">
            <p>
              <T k="footerNote" />
            </p>
            <p>
              <T k="adults" />
            </p>
          </div>
          {clearError && <ErrorMessage error={clearError} onRetry={clear} />}
        </div>
      </footer>
    </div>
  )
}
