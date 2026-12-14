import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useMutation } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { useApp } from '../lib/store'
import { api } from '../lib/api'
import { useBootstrap, useOnline } from '../lib/hooks'
import { Dialog, T, Icon, ErrorMessage, LanguageSwitch, Spinner } from './ui'

export default function Consent() {
  const { intent, setIntent, setSession } = useApp(),
    navigate = useNavigate(),
    location = useLocation()
  const { data, refetch } = useBootstrap(),
    online = useOnline()
  const { i18n } = useTranslation()
  const [checks, setChecks] = useState({
    adult: false,
    processing: false,
    analytics: false,
    review: false,
  })
  const mutation = useMutation({
    mutationFn: (consent) =>
      api('/sessions', {
        method: 'POST',
        body: { language: i18n.language, consent },
      }),
    onSuccess: (session) => {
      const target = intent
      setSession(session)
      setIntent(null)
      navigate(target)
    },
    onError: async (error) => {
      if (error.error_code === 'consent_version_unknown') {
        await refetch()
        setChecks({
          adult: false,
          processing: false,
          analytics: false,
          review: false,
        })
      }
    },
  })
  function close() {
    setIntent(null)
    if (location.pathname !== '/') navigate('/')
  }
  return (
    <Dialog open={Boolean(intent)} title="beforeStart" onClose={close}>
      <div className="mb-7 flex items-center justify-between">
        <span className="grid h-12 w-12 place-items-center rounded-xl bg-brand-50 text-brand-700">
          <Icon name="lock" />
        </span>
        <LanguageSwitch compact />
      </div>
      <h2 className="text-2xl font-semibold tracking-tight">
        <T k="beforeStart" />
      </h2>
      <p className="mt-3 text-sm leading-relaxed text-muted">
        <T k="consentIntro" />
      </p>
      <p className="mt-4 rounded-control bg-canvas p-4 text-sm leading-relaxed text-muted">
        <T k="retention" />
      </p>
      <Link
        to="/privacy"
        className="text-link mb-3 text-sm"
        onClick={() => setIntent(null)}
      >
        <T k="privacyRead" />
      </Link>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          if (checks.adult && checks.processing && data)
            mutation.mutate({ ...checks, version: data.consent_version })
        }}
      >
        <div className="space-y-1">
          {[
            ['adult', 'ageConsent'],
            ['processing', 'processConsent'],
            ['analytics', 'analyticsConsent'],
            ['review', 'reviewConsent'],
          ].map(([key, label], index) => (
            <label
              key={key}
              className="flex min-h-12 cursor-pointer items-start gap-3 rounded-control py-3 text-sm leading-relaxed"
            >
              <input
                type="checkbox"
                checked={checks[key]}
                required={index < 2}
                onChange={(e) =>
                  setChecks({ ...checks, [key]: e.target.checked })
                }
                className="mt-1 h-5 w-5 shrink-0 accent-brand-700"
              />
              <span>
                <T k={label} />
                <span className="ml-2 text-xs text-muted">
                  (<T k={index < 2 ? 'required' : 'optional'} />)
                </span>
              </span>
            </label>
          ))}
        </div>
        <div className="mt-5 flex flex-col gap-2">
          <button
            type="submit"
            className="btn-primary w-full"
            disabled={
              !checks.adult ||
              !checks.processing ||
              mutation.isPending ||
              !data ||
              !online
            }
          >
            {mutation.isPending && <Spinner />}
            <T k="continue" />
          </button>
          <button type="button" className="btn-quiet" onClick={close}>
            <T k="notNow" />
          </button>
        </div>
        {mutation.error && <ErrorMessage error={mutation.error} />}
      </form>
      <p className="mt-4 text-xs text-muted">{data?.consent_version}</p>
      <div className="mt-3 flex flex-wrap gap-x-5 border-t border-line pt-2 text-xs">
        {['privacy', 'help', 'accessibility'].map((key) => (
          <Link
            className="text-link"
            key={key}
            to={`/${key}`}
            onClick={() => setIntent(null)}
          >
            <T k={key} />
          </Link>
        ))}
      </div>
    </Dialog>
  )
}
