import { useEffect, useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import { useApp } from '../lib/store'
import { api, postTask } from '../lib/api'
import { useBootstrap, useOnline } from '../lib/hooks'
import { hasSensitive, maskSensitive } from '../lib/safety'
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

export default function TaskInput({ kind }) {
  const isMessage = kind === 'message',
    limit = isMessage ? 4000 : 1000,
    draftName = isMessage ? 'messageDraft' : 'questionDraft'
  const { setDraft, [draftName]: text } = useApp(),
    { data } = useBootstrap(),
    { i18n, t } = useTranslation(),
    online = useOnline(),
    navigate = useNavigate()
  const [attachment, setAttachment] = useState(null),
    [exampleId, setExampleId] = useState(null),
    [validation, setValidation] = useState(false)
  useEffect(
    () => () => {
      if (attachment?.url) URL.revokeObjectURL(attachment.url)
    },
    [attachment],
  )
  const mutation = useMutation({
    mutationFn: async () => {
      if (!text.trim() && !attachment) {
        setValidation(true)
        throw Object.assign(new Error('empty'), {
          message_key: 'requiredInput',
        })
      }
      if (text.length > limit)
        throw Object.assign(new Error('limit'), {
          message_key: 'errors.input_too_long',
        })
      let upload_id
      if (attachment) {
        const upload = await api('/documents', {
          method: 'POST',
          body: {
            file_name: maskSensitive(attachment.file.name),
            content_type: attachment.file.type,
            size_bytes: attachment.file.size,
            page_count: 1,
          },
        })
        const response = await fetch(upload.upload_url, {
          method: 'PUT',
          headers: {
            Authorization: `Bearer ${useApp.getState().session.token}`,
          },
          body: attachment.file,
        })
        if (!response.ok)
          throw Object.assign(new Error('network'), {
            message_key: 'errors.network',
          })
        await api(`/documents/${upload.upload_id}/commit`, { method: 'POST' })
        upload_id = upload.upload_id
      }
      return postTask(kind, {
        text,
        language: i18n.language,
        ...(upload_id ? { upload_id } : {}),
        ...(exampleId
          ? isMessage
            ? { scenario: exampleId }
            : { prompt_id: exampleId }
          : {}),
      })
    },
    onSuccess: (task) => navigate(`/task/${task.task_id}`),
  })
  function update(value) {
    setDraft(draftName, value)
    setExampleId(null)
    setValidation(false)
  }
  const sensitive = hasSensitive(text)
  return (
    <Flow>
      <BackLink />
      <PageHeading
        eyebrow={isMessage ? 'message' : 'ask'}
        title={isMessage ? 'message' : 'ask'}
        description={isMessage ? 'messageIntro' : 'askIntro'}
      />
      <div className="input-layout">
        <form
          className="card"
          onSubmit={(e) => {
            e.preventDefault()
            mutation.mutate()
          }}
        >
          <label
            htmlFor="task-text"
            className="mb-3 block text-sm font-semibold"
          >
            <T k={isMessage ? 'messageLabel' : 'questionLabel'} />
          </label>
          <textarea
            id="task-text"
            value={text}
            maxLength={limit}
            aria-invalid={validation || text.length > limit}
            aria-describedby="text-help text-count"
            onChange={(e) => update(e.target.value)}
            rows={isMessage ? 8 : 5}
            className="field leading-relaxed"
            placeholder={t(
              isMessage ? 'messagePlaceholder' : 'questionPlaceholder',
            )}
          />
          <div className="mt-2 flex justify-between gap-4">
            <p id="text-help" className="text-xs leading-relaxed text-muted">
              <T k="noPersonal" />
            </p>
            <p
              id="text-count"
              className="shrink-0 text-xs tabular-nums text-muted"
            >
              {text.length.toLocaleString()} / {limit.toLocaleString()}
            </p>
          </div>
          {sensitive && (
            <div className="mt-5">
              <Alert kind="warning">
                <T k="neverShare" />
              </Alert>
              <div className="mt-3 rounded-control bg-canvas p-4">
                <p className="mb-2 text-xs font-semibold text-muted">
                  <T k="maskedPreview" />
                </p>
                <p className="whitespace-pre-wrap break-words text-sm leading-relaxed">
                  {maskSensitive(text)}
                </p>
              </div>
            </div>
          )}
          {isMessage && (
            <div className="mt-5 rounded-control border border-dashed border-line bg-canvas/50 p-4">
              <FilePicker
                screenshot
                onFiles={(pages) => {
                  if (attachment) URL.revokeObjectURL(attachment.url)
                  setAttachment(pages[0])
                  pages.slice(1).forEach((p) => URL.revokeObjectURL(p.url))
                }}
              />
              {attachment && (
                <div className="mt-3 flex items-center gap-3 rounded-control border border-line p-3">
                  <img
                    src={attachment.url}
                    alt={t('screenshot')}
                    className="h-16 w-16 object-contain"
                  />
                  <span className="min-w-0 flex-1 truncate text-sm">
                    {maskSensitive(attachment.file.name)}
                  </span>
                  <button
                    type="button"
                    className="btn-quiet"
                    aria-label={t('remove')}
                    onClick={() => {
                      URL.revokeObjectURL(attachment.url)
                      setAttachment(null)
                    }}
                  >
                    <Icon name="close" size={18} />
                  </button>
                </div>
              )}
            </div>
          )}
          <div className="mt-6 flex flex-col justify-between gap-4 border-t border-line pt-5 sm:flex-row sm:items-center">
            <p className="flex items-start gap-2 text-xs leading-relaxed text-muted">
              <Icon name={isMessage ? 'lock' : 'info'} size={16} />
              <T k={isMessage ? 'linksInert' : 'guidanceNote'} />
            </p>
            <button
              className="btn-primary shrink-0"
              type="submit"
              disabled={
                mutation.isPending || !online || (!text.trim() && !attachment)
              }
            >
              {mutation.isPending && <Spinner />}
              <T k={isMessage ? 'checkNow' : 'askNow'} />
            </button>
          </div>
          {mutation.error && (
            <div className="mt-4">
              <ErrorMessage error={mutation.error} />
            </div>
          )}
        </form>
        <aside className="card">
          <div className="mb-3 flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-control bg-brand-50 text-brand-600">
              <Icon name="book" size={20} />
            </span>
            <h2 className="text-base font-semibold text-brand-900">
              <T k="tryExample" />
            </h2>
          </div>
          <p className="mb-5 text-sm leading-relaxed text-muted">
            <T k="examplesIntro" />
          </p>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-1">
            {isMessage
              ? data?.message_examples.map((example) => (
                  <button
                    type="button"
                    key={example.id}
                    className="example-choice"
                    aria-pressed={exampleId === example.id}
                    onClick={() => {
                      setDraft(draftName, example.text)
                      setExampleId(example.id)
                      setValidation(false)
                    }}
                  >
                    {example.title}
                  </button>
                ))
              : data?.prompts.map((prompt) => (
                  <button
                    type="button"
                    key={prompt.id}
                    className="example-choice"
                    aria-pressed={exampleId === prompt.id}
                    onClick={() => {
                      setDraft(draftName, prompt.text)
                      setExampleId(prompt.id)
                      setValidation(false)
                    }}
                  >
                    {prompt.text}
                  </button>
                ))}
          </div>
        </aside>
      </div>
    </Flow>
  )
}
