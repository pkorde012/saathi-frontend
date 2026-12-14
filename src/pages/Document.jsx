import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useMutation } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { useApp } from '../lib/store'
import { api, postTask } from '../lib/api'
import { useBootstrap, useOnline } from '../lib/hooks'
import { samplePage, transformPage, validateSelection } from '../lib/uploads'
import { maskSensitive } from '../lib/safety'
import FilePicker from '../components/FilePicker'
import {
  T,
  Icon,
  Flow,
  BackLink,
  PageHeading,
  ErrorMessage,
  Spinner,
  Alert,
} from '../components/ui'

export function DocumentCapture() {
  const { t } = useTranslation()
  const navigate = useNavigate(),
    { data } = useBootstrap(),
    online = useOnline()
  const { setFiles, setScenario } = useApp()
  const [choice, setChoice] = useState('standard'),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(null)
  async function chooseSample() {
    setBusy(true)
    setError(null)
    try {
      const page = await samplePage(
        data.sample_document.images?.[choice] || data.sample_document.image,
      )
      setFiles([page])
      setScenario(choice)
      navigate('/document/review')
    } catch (e) {
      setError(e)
    } finally {
      setBusy(false)
    }
  }
  return (
    <Flow>
      <BackLink />
      <PageHeading
        eyebrow="document"
        title="document"
        description="captureIntro"
      />
      <div className="grid min-w-0 items-start gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="card">
          <FilePicker
            onFiles={(pages) => {
              setFiles(pages)
              setScenario('standard')
              navigate('/document/review')
            }}
          />
          <div className="mt-6 flex gap-3 rounded-control bg-canvas p-4">
            <Icon name="camera" size={20} className="mt-1 text-brand-600" />
            <div>
              <h2 className="text-sm font-semibold">
                <T k="captureTip" />
              </h2>
              <p className="mt-1 text-sm leading-relaxed text-muted">
                <T k="captureTipText" />
              </p>
            </div>
          </div>
        </div>
        <aside className="card">
          <div className="mb-5 flex items-center gap-3">
            <Icon name="spark" size={20} className="text-brand-600" />
            <h2 className="text-base font-semibold">
              <T k="useSample" />
            </h2>
          </div>
          <label
            className="mb-2 block text-sm text-muted"
            htmlFor="document-scenario"
          >
            <T k="sampleChoice" />
          </label>
          <p className="mb-5 text-sm leading-relaxed text-muted">
            <T k="examplesIntro" />
          </p>
          <div className="flex flex-col gap-3">
            <select
              id="document-scenario"
              value={choice}
              onChange={(e) => setChoice(e.target.value)}
              className="field min-w-0 flex-1"
            >
              {data?.document_scenarios.map((scenario) => (
                <option key={scenario} value={scenario}>
                  {t(scenario)}
                </option>
              ))}
            </select>
            <button
              className="btn-secondary shrink-0"
              onClick={chooseSample}
              disabled={!data || busy || !online}
            >
              {busy && <Spinner />}
              <T k="useSample" />
            </button>
          </div>
          {error && <ErrorMessage error={error} />}
        </aside>
      </div>
      <p className="mt-6 flex gap-2 text-xs leading-relaxed text-muted">
        <Icon name="lock" size={16} />
        <T k="demoPrivacy" />
      </p>
    </Flow>
  )
}
export function DocumentReview() {
  const { files, setFiles, scenario } = useApp(),
    navigate = useNavigate(),
    { i18n, t } = useTranslation(),
    online = useOnline()
  const [editing, setEditing] = useState(false),
    [error, setError] = useState(null),
    [progress, setProgress] = useState(0)
  const mutation = useMutation({
    mutationFn: async () => {
      validateSelection(files.map((p) => p.file))
      const upload_ids = []
      for (let index = 0; index < files.length; index++) {
        const page = files[index]
        const upload = await api('/documents', {
          method: 'POST',
          body: {
            file_name: maskSensitive(page.file.name),
            content_type: page.file.type,
            size_bytes: page.file.size,
            page_count: 1,
          },
        })
        const response = await fetch(upload.upload_url, {
          method: 'PUT',
          headers: {
            Authorization: `Bearer ${useApp.getState().session.token}`,
          },
          body: page.file,
        })
        if (!response.ok)
          throw Object.assign(new Error('upload'), {
            message_key: 'errors.network',
          })
        await api(`/documents/${upload.upload_id}/commit`, { method: 'POST' })
        const status = await api(`/documents/${upload.upload_id}`)
        if (status.state !== 'ready')
          throw Object.assign(new Error('upload'), {
            message_key: 'errors.unreadable_input',
          })
        upload_ids.push(upload.upload_id)
        setProgress(Math.round(((index + 1) / files.length) * 100))
      }
      return postTask('document', {
        upload_ids,
        language: i18n.language,
        scenario,
      })
    },
    onSuccess: (task) => navigate(`/task/${task.task_id}`),
  })
  async function transform(page, rotation, cropped) {
    setEditing(true)
    setError(null)
    try {
      const updated = await transformPage(page, rotation, cropped)
      const next = files.map((p) => (p.id === page.id ? updated : p))
      validateSelection(next.map((p) => p.file))
      URL.revokeObjectURL(page.url)
      setFiles(next)
    } catch (e) {
      setError(e)
    } finally {
      setEditing(false)
    }
  }
  function move(index, offset) {
    const next = [...files]
    ;[next[index], next[index + offset]] = [next[index + offset], next[index]]
    setFiles(next)
  }
  if (!files.length)
    return (
      <Flow>
        <BackLink to="/document" label="document" />
        <PageHeading title="reviewTitle" />
        <Alert>
          <T k="captureIntro" />
        </Alert>
        <Link to="/document" className="btn-primary mt-6">
          <T k="upload" />
        </Link>
      </Flow>
    )
  return (
    <Flow wide>
      <BackLink to="/document" label="document" />
      <PageHeading title="reviewTitle" description="reviewIntro" />
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted">
          <T k="pagesCount" values={{ count: files.length }} /> / 5{' '}
          <span className="mx-2">·</span>{' '}
          {(files.reduce((sum, p) => sum + p.file.size, 0) / 1048576).toFixed(
            2,
          )}{' '}
          / 10 MB
        </p>
        <FilePicker
          existing={files}
          compact
          onFiles={(pages) => setFiles([...files, ...pages])}
        />
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        {files.map((page, index) => (
          <article
            className="overflow-hidden rounded-card border border-line bg-white"
            key={page.id}
          >
            <div className="flex items-center justify-between border-b border-line px-5 py-3">
              <h2 className="text-sm font-semibold">
                <T k="page" /> {index + 1}
              </h2>
              <div className="flex gap-1">
                <button
                  disabled={index === 0 || mutation.isPending}
                  className="btn-quiet"
                  aria-label={`${t('previous')} ${index + 1}`}
                  onClick={() => move(index, -1)}
                >
                  ‹
                </button>
                <button
                  disabled={index === files.length - 1 || mutation.isPending}
                  className="btn-quiet"
                  aria-label={`${t('next')} ${index + 1}`}
                  onClick={() => move(index, 1)}
                >
                  ›
                </button>
                <button
                  disabled={mutation.isPending}
                  className="btn-quiet text-danger"
                  aria-label={`${t('remove')} ${index + 1}`}
                  onClick={() => {
                    URL.revokeObjectURL(page.url)
                    setFiles(files.filter((p) => p.id !== page.id))
                  }}
                >
                  <Icon name="trash" size={18} />
                </button>
              </div>
            </div>
            <div className="bg-brand-50/50 p-5">
              <img
                src={page.url}
                alt={`${t('page')} ${index + 1}`}
                className="mx-auto h-80 max-w-full object-contain shadow-soft"
              />
            </div>
            <div className="space-y-3 p-4">
              <p className="truncate text-xs text-muted">
                {maskSensitive(page.file.name)}
              </p>
              <div className="flex flex-wrap gap-2">
                <button
                  disabled={editing || mutation.isPending}
                  className="btn-secondary px-3"
                  onClick={() =>
                    transform(page, (page.rotation + 90) % 360, page.cropped)
                  }
                >
                  <Icon name="rotate" size={17} />
                  <T k="rotate" />
                </button>
                <button
                  disabled={editing || mutation.isPending}
                  title={t('cropNote')}
                  className="btn-secondary px-3"
                  onClick={() => transform(page, page.rotation, !page.cropped)}
                >
                  <Icon name="crop" size={17} />
                  <T k={page.cropped ? 'undo' : 'crop'} />
                </button>
                <FilePicker
                  replacement
                  existing={files.filter((p) => p.id !== page.id)}
                  onFiles={(pages) => {
                    URL.revokeObjectURL(page.url)
                    setFiles(
                      files.flatMap((p) => (p.id === page.id ? pages : p)),
                    )
                  }}
                />
              </div>
            </div>
          </article>
        ))}
      </div>
      {(error || mutation.error) && (
        <div className="mt-5">
          <ErrorMessage error={error || mutation.error} />
        </div>
      )}
      {mutation.isPending && (
        <div className="mt-5" role="status">
          <p className="mb-2 text-sm">
            <T k="uploading" /> {progress}%
          </p>
          <progress
            aria-label={t('uploading')}
            value={progress}
            max={100}
            className="h-2 w-full accent-brand-700"
          />
        </div>
      )}
      <div className="mt-8 flex justify-end">
        <button
          className="btn-primary w-full sm:w-auto"
          disabled={editing || mutation.isPending || !online}
          onClick={() => {
            setProgress(0)
            mutation.mutate()
          }}
        >
          {(editing || mutation.isPending) && <Spinner />}
          <T k="explainNow" />
        </button>
      </div>
    </Flow>
  )
}
