import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { safeUrl } from '../lib/safety'

export function T({ k, values, className = '' }) {
  const { t, i18n } = useTranslation()
  const missing = !i18n.getResource(
    i18n.resolvedLanguage || i18n.language,
    'translation',
    k,
  )
  return (
    <span className={className}>
      {t(k, values)}
      {missing && (
        <small className="ml-2 inline-block rounded bg-caution-light px-2 py-1 text-xs text-caution">
          {t('shownEnglish')}
        </small>
      )}
    </span>
  )
}
export function Icon({ name = 'leaf', size = 24, className = '', ...props }) {
  const paths = {
    leaf: (
      <>
        <path d="M19 4c-7-1-13 2-13 8a6 6 0 0 0 6 6c6 0 8-7 7-14Z" />
        <path d="m5 21 9-11M9 16l-1-5m4 2 5 1" />
      </>
    ),
    document: (
      <>
        <path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9Z" />
        <path d="M14 3v6h6M8 13h8M8 17h5" />
      </>
    ),
    message: (
      <>
        <path d="M21 11a8 8 0 0 1-8 8H6l-4 3V11a8 8 0 0 1 8-8h3a8 8 0 0 1 8 8Z" />
        <path d="M7 9h9M7 13h6" />
      </>
    ),
    question: (
      <>
        <path d="M21 11a9 9 0 0 1-9 9H5l-3 2V11a9 9 0 0 1 19 0Z" />
        <path d="M9 8a3 3 0 0 1 6 0c0 2-3 2-3 4m0 3h.01" />
      </>
    ),
    lock: (
      <>
        <rect x="5" y="10" width="14" height="11" rx="2" />
        <path d="M8 10V7a4 4 0 0 1 8 0v3m-4 5v2" />
      </>
    ),
    globe: (
      <>
        <circle cx="12" cy="12" r="9" />
        <ellipse cx="12" cy="12" rx="4" ry="9" />
        <path d="M3 12h18" />
      </>
    ),
    upload: (
      <>
        <path d="M12 16V4m-5 5 5-5 5 5M4 16v4h16v-4" />
      </>
    ),
    camera: (
      <>
        <path d="m8 5 2-2h4l2 2h4v15H4V5Z" />
        <circle cx="12" cy="12" r="4" />
      </>
    ),
    shield: (
      <>
        <path d="m12 3 8 3v6c0 5-8 9-8 9S4 17 4 12V6Z" />
        <path d="M12 8v5m0 3h.01" />
      </>
    ),
    info: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 11v6m0-10h.01" />
      </>
    ),
    warning: (
      <>
        <path d="m12 3 10 18H2Z" />
        <path d="M12 9v5m0 3h.01" />
      </>
    ),
    close: <path d="m6 6 12 12M6 18 18 6" />,
    copy: (
      <>
        <rect x="8" y="8" width="12" height="13" rx="2" />
        <path d="M16 8V3H3v13h5" />
      </>
    ),
    spark: (
      <>
        <path d="m12 3 2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5Z" />
        <path d="m20 2 .5 1.5L22 4l-1.5.5L20 6l-.5-1.5L18 4l1.5-.5Z" />
      </>
    ),
    rotate: (
      <>
        <path d="M4 10a8 8 0 1 1 1 8M4 4v6h6" />
      </>
    ),
    crop: <path d="M7 3v14h14M3 7h14v14" />,
    trash: (
      <>
        <path d="M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v6m4-6v6" />
      </>
    ),
    chevron: <path d="m9 5 7 7-7 7" />,
    chevronDown: <path d="m6 9 6 6 6-6" />,
    check: <path d="m5 12 4 4L19 6" />,
    clock: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 2" />
      </>
    ),
    plus: <path d="M12 4v16M4 12h16" />,
    book: (
      <>
        <path d="M12 5C8 2 3 4 3 4v15s5-2 9 1c4-3 9-1 9-1V4s-5-2-9 1Zm0 0v15" />
      </>
    ),
    wifi: (
      <>
        <path d="m3 3 18 18M2 8a16 16 0 0 1 4-2m4-1a16 16 0 0 1 12 3M5 12a11 11 0 0 1 4-2m5 0a11 11 0 0 1 5 2M8 16a6 6 0 0 1 8 0m-4 4h.01" />
      </>
    ),
    heart: (
      <path d="M20 5c-3-3-7-1-8 1-1-2-5-4-8-1-5 5 2 11 8 15 6-4 13-10 8-15Z" />
    ),
  }
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={`shrink-0 ${className}`}
      {...props}
    >
      {paths[name] || paths.info}
    </svg>
  )
}
export function LanguageSwitch({ compact = false }) {
  return (
    <span
      aria-label="Language: English"
      className={`flex min-h-12 items-center gap-2 rounded-control border border-line bg-white px-3 text-sm font-medium text-ink ${compact ? '' : 'px-4'}`}
    >
      <Icon name="globe" size={18} className="text-muted" />
      English
    </span>
  )
}
export function Alert({
  children,
  kind = 'info',
  className = '',
  role = 'status',
}) {
  const styles = {
    info: 'border-brand-200 bg-brand-50 text-brand-800',
    warning: 'border-caution-line bg-caution-light text-caution',
    danger: 'border-danger-line bg-danger-light text-danger',
  }
  return (
    <div
      role={role}
      className={`flex items-start gap-3 rounded-control border p-4 text-sm leading-relaxed ${styles[kind]} ${className}`}
    >
      <Icon
        name={kind === 'info' ? 'info' : 'warning'}
        size={20}
        className="mt-0.5"
      />
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  )
}
function ErrorContent({ error, onRetry }) {
  const [seconds, setSeconds] = useState(error?.retry_after_s || 0)
  useEffect(() => {
    if (!seconds) return
    const timer = setTimeout(() => setSeconds((s) => s - 1), 1000)
    return () => clearTimeout(timer)
  }, [seconds])
  if (!error) return null
  return (
    <Alert kind="danger" role="alert">
      <T k={error.message_key || 'errors.internal'} />
      {seconds > 0 && (
        <p className="mt-2">
          <T k="retryAfter" values={{ seconds }} />
        </p>
      )}
      {onRetry && (
        <button
          type="button"
          className="btn-secondary mt-3"
          disabled={seconds > 0}
          onClick={onRetry}
        >
          <T k="retry" />
        </button>
      )}
    </Alert>
  )
}
export function ErrorMessage({ error, onRetry }) {
  return error ? (
    <ErrorContent
      key={error.request_id || error.message_key}
      error={error}
      onRetry={onRetry}
    />
  ) : null
}
export function PageHeading({ title, description, eyebrow, children }) {
  return (
    <div className="mb-8 border-b border-line pb-6">
      {eyebrow && (
        <p className="eyebrow mb-4 inline-flex items-center gap-2 rounded-full bg-brand-50 px-3 py-2">
          <Icon
            name={
              eyebrow === 'ask'
                ? 'question'
                : eyebrow === 'privacy'
                  ? 'lock'
                  : eyebrow
            }
            size={15}
          />
          <T k={eyebrow} />
        </p>
      )}
      <h1 className="page-title">
        <T k={title} />
      </h1>
      {description && (
        <p className="mt-3 max-w-3xl text-body text-muted">
          <T k={description} />
        </p>
      )}
      {children}
    </div>
  )
}
export function Flow({ children }) {
  return (
    <div className="page-shell pb-12 pt-5 sm:pb-16 sm:pt-8">{children}</div>
  )
}
export function BackLink({ to = '/', label = 'home' }) {
  return (
    <Link className="text-link mb-5 text-sm no-underline" to={to}>
      <span aria-hidden="true">‹</span>
      <T k={label} />
    </Link>
  )
}
export function Spinner() {
  return (
    <span
      className="inline-block h-5 w-5 animate-spin rounded-full border-2 border-current border-r-transparent"
      aria-hidden="true"
    />
  )
}
export function Loading() {
  return (
    <div
      role="status"
      className="flex items-center justify-center gap-3 py-16 text-muted"
    >
      <Spinner />
      <T k="loading" />
    </div>
  )
}
export function Dialog({ open, title, onClose, children }) {
  const ref = useRef(null)
  const { t } = useTranslation()
  useEffect(() => {
    if (open && !ref.current.open) ref.current.showModal()
    if (!open && ref.current.open) ref.current.close()
  }, [open])
  return (
    <dialog
      ref={ref}
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      aria-label={t(title)}
      className="m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-xl overflow-y-auto rounded-panel border border-line bg-white p-0 text-ink shadow-raised backdrop:bg-brand-900/45"
    >
      <div className="p-6 sm:p-8">{children}</div>
    </dialog>
  )
}
export function ReferenceLinks({ links = [] }) {
  return (
    <ul className="space-y-3">
      {links.map((link, index) => {
        const url = safeUrl(link.url)
        return (
          <li key={index}>
            {url ? (
              <a
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-link break-words"
              >
                {link.title}
              </a>
            ) : (
              <span>{link.title}</span>
            )}
            {link.jurisdiction && (
              <p className="text-sm text-muted">
                {link.jurisdiction}
                {link.last_reviewed ? ` · ${link.last_reviewed}` : ''}
              </p>
            )}
          </li>
        )
      })}
    </ul>
  )
}
