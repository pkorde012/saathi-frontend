import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useMutation, useQuery } from '@tanstack/react-query'
import { useApp } from '../lib/store'
import { api, clearSession, queryClient } from '../lib/api'
import { useBegin, useBootstrap, useOnline } from '../lib/hooks'
import { maskSensitive } from '../lib/safety'
import {
  T,
  Icon,
  Flow,
  BackLink,
  PageHeading,
  ErrorMessage,
  Spinner,
  Alert,
  ReferenceLinks,
} from '../components/ui'

export function Privacy() {
  const { session } = useApp(),
    { data } = useBootstrap(),
    online = useOnline(),
    begin = useBegin(),
    navigate = useNavigate()
  const [type, setType] = useState('correction'),
    [text, setText] = useState('')
  const clear = useMutation({
    mutationFn: async () => {
      try {
        return await clearSession()
      } catch (error) {
        if (error.error_code !== 'network') throw error
        queryClient.clear()
        useApp.getState().reset({ key: 'sessionCleared' })
      }
    },
    onSuccess: () => navigate('/'),
  })
  const request = useMutation({
    mutationFn: () =>
      api('/requests', {
        method: 'POST',
        body: { type, text: maskSensitive(text) },
      }),
    onSuccess: () => setText(''),
  })
  return (
    <Flow>
      <BackLink />
      <PageHeading
        eyebrow="privacy"
        title="privacyTitle"
        description="privacyIntro"
      />
      <Alert className="mb-6">
        <T k="demoPrivacy" />
      </Alert>
      <div className="space-y-5">
        {[
          ['document', 'whatProcessed', 'whatProcessedText'],
          ['clock', 'retentionTitle', 'retention'],
        ].map(([icon, title, copy]) => (
          <section key={title} className="card">
            <div className="mb-4 flex items-center gap-3">
              <Icon name={icon} size={21} className="text-brand-600" />
              <h2 className="text-lg font-semibold">
                <T k={title} />
              </h2>
            </div>
            <p className="text-sm leading-relaxed text-muted">
              <T k={copy} />
            </p>
          </section>
        ))}
        <section className="card">
          <h2 className="mb-3 text-lg font-semibold">
            <T k="yourControl" />
          </h2>
          <p className="text-sm leading-relaxed text-muted">
            <T k="clearExplanation" />
          </p>
          {session ? (
            <button
              disabled={clear.isPending}
              className="btn-secondary mt-5 border-danger-line text-danger"
              onClick={() => clear.mutate()}
            >
              {clear.isPending ? <Spinner /> : <Icon name="trash" size={18} />}
              <T k="clear" />
            </button>
          ) : (
            <p className="mt-5 text-sm text-muted">
              <T k="noSession" />
            </p>
          )}
          {clear.error && <ErrorMessage error={clear.error} />}
        </section>
        <section className="card">
          <h2 className="mb-5 text-lg font-semibold">
            <T k="requestTitle" />
          </h2>
          {request.isSuccess && (
            <Alert className="mb-5">
              <T k="requestSent" />{' '}
              <span className="break-all">{request.data.request_ref}</span>
            </Alert>
          )}
          {!session ? (
            <button className="btn-secondary" onClick={() => begin('/privacy')}>
              <T k="beforeStart" />
            </button>
          ) : (
            <form
              className="space-y-4"
              onSubmit={(e) => {
                e.preventDefault()
                request.mutate()
              }}
            >
              <label
                className="block text-sm font-medium"
                htmlFor="request-type"
              >
                <T k="requestType" />
              </label>
              <select
                id="request-type"
                className="field"
                value={type}
                onChange={(e) => setType(e.target.value)}
              >
                <option value="correction">Correction</option>
                <option value="deletion">Deletion</option>
              </select>
              <label
                className="block text-sm leading-relaxed"
                htmlFor="request-text"
              >
                <T k="requestText" />
              </label>
              <textarea
                className="field"
                id="request-text"
                rows={4}
                maxLength={1000}
                value={text}
                onChange={(e) => setText(e.target.value)}
                aria-describedby="request-count"
              />
              <p id="request-count" className="text-right text-xs text-muted">
                {text.length} / 1,000
              </p>
              <button
                className="btn-primary"
                disabled={!text.trim() || request.isPending || !online}
                type="submit"
              >
                {request.isPending && <Spinner />}
                <T k="sendRequest" />
              </button>
              {request.error && <ErrorMessage error={request.error} />}
            </form>
          )}
        </section>
      </div>
      <p className="mt-6 text-xs text-muted">{data?.consent_version}</p>
    </Flow>
  )
}
export function Help() {
  const { data } = useBootstrap(),
    online = useOnline()
  const health = useQuery({
    queryKey: ['health'],
    queryFn: () => api('/health'),
    networkMode: 'always',
  })
  return (
    <Flow>
      <BackLink />
      <PageHeading title="help" description="helpIntro" />
      <section className="overflow-hidden rounded-card border border-line bg-white">
        {[1, 2, 3, 4].map((n) => (
          <details
            className="group border-b border-line last:border-b-0"
            key={n}
          >
            <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-4 px-6 py-5 text-sm font-semibold">
              <T k={`faq${n}`} />
              <Icon
                name="chevronDown"
                size={18}
                className="transition-transform group-open:rotate-180"
              />
            </summary>
            <p className="px-6 pb-6 text-sm leading-relaxed text-muted">
              <T k={`faq${n}a`} />
            </p>
          </details>
        ))}
      </section>
      <section className="card mt-6">
        <h2 className="mb-3 text-lg font-semibold">
          <T k="contact" />
        </h2>
        <p className="text-sm leading-relaxed text-muted">
          <T k="contactText" />
        </p>
        <Link to="/privacy" className="text-link mt-2 text-sm">
          <T k="requestTitle" />
        </Link>
      </section>
      {data?.resources && (
        <section className="card mt-6">
          <h2 className="mb-3 text-lg font-semibold">
            <T k="resources" />
          </h2>
          <ReferenceLinks links={data.resources} />
          <p className="mt-3 text-xs leading-relaxed text-muted">
            <T k="resourceReview" />
          </p>
        </section>
      )}
      <div className="mt-6 flex items-center justify-between gap-4 rounded-control border border-line px-5 py-4 text-sm">
        <span className="text-muted">
          <T k="serviceStatus" />
        </span>
        <span className="font-medium">
          <T k={online && health.data ? 'available' : 'offlineStatus'} />
        </span>
      </div>
    </Flow>
  )
}
export function Accessibility() {
  const { largeText, highContrast, setSetting } = useApp()
  return (
    <Flow>
      <BackLink />
      <PageHeading title="accessibility" description="accessibilityIntro" />
      <div className="card space-y-6">
        {[
          ['largeText', largeText, 'textSize', 'textSizeDesc'],
          ['highContrast', highContrast, 'contrast', 'contrastDesc'],
        ].map(([key, checked, title, description]) => (
          <label
            className="flex min-h-16 cursor-pointer items-center justify-between gap-6 border-b border-line pb-6 last:border-0 last:pb-0"
            key={key}
          >
            <span>
              <span className="block text-base font-semibold">
                <T k={title} />
              </span>
              <span className="mt-2 block text-sm leading-relaxed text-muted">
                <T k={description} />
              </span>
            </span>
            <input
              type="checkbox"
              checked={checked}
              onChange={(e) => setSetting(key, e.target.checked)}
              className="h-6 w-6 shrink-0 accent-brand-700"
            />
          </label>
        ))}
      </div>
      <div className="mt-6 rounded-card border border-line bg-white p-6">
        <Icon name="info" size={22} className="mb-4 text-brand-500" />
        <p className="text-sm leading-relaxed text-muted">
          <T k="accessibilityText" />
        </p>
      </div>
    </Flow>
  )
}
export function NotFound() {
  return (
    <Flow>
      <BackLink />
      <PageHeading title="notFoundTitle" />
      <Link to="/" className="btn-primary">
        <T k="home" />
      </Link>
    </Flow>
  )
}
