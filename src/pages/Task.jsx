import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { useMutation, useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { api, clearSession, postTask } from '../lib/api'
import { useApp } from '../lib/store'
import { useBootstrap, useOnline } from '../lib/hooks'
import {
  maskSensitive,
  pollInterval,
  terminalStates,
  displayState,
} from '../lib/safety'
import Feedback from '../components/Feedback'
import {
  T,
  Icon,
  Flow,
  BackLink,
  PageHeading,
  ErrorMessage,
  Spinner,
  Alert,
  Loading,
  ReferenceLinks,
} from '../components/ui'

function useTask(id) {
  const session = useApp((s) => s.session),
    [started] = useState(() => Date.now()),
    online = useOnline()
  const query = useQuery({
    queryKey: ['task', session?.token, id],
    queryFn: () => api(`/tasks/${id}`),
    enabled: Boolean(session),
    networkMode: 'always',
    staleTime: 0,
    refetchInterval: (q) =>
      online
        ? pollInterval(
            q.state.data,
            Date.now(),
            q.state.data?.created_at || started,
          )
        : false,
    refetchOnReconnect: 'always',
  })
  return query
}
function Section({ title, children, className = '', id }) {
  return (
    <section id={id} className={`card ${className}`}>
      <h2 className="mb-5 text-lg font-semibold tracking-tight">
        <T k={title} />
      </h2>
      {children}
    </section>
  )
}
function Steps({ items = [] }) {
  return (
    <ol className="space-y-4">
      {items.map((step, index) => (
        <li className="flex gap-3 text-sm leading-relaxed" key={index}>
          <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-brand-50 text-xs font-semibold text-brand-700">
            {index + 1}
          </span>
          <span>{maskSensitive(step)}</span>
        </li>
      ))}
    </ol>
  )
}
function ResultActions({ taskId, steps, allowSimplify = true }) {
  const navigate = useNavigate(),
    online = useOnline(),
    [copied, setCopied] = useState(false),
    [copyError, setCopyError] = useState(null)
  const simplify = useMutation({
    mutationFn: () =>
      api(`/tasks/${taskId}/simplify`, {
        method: 'POST',
        headers: { 'Idempotency-Key': crypto.randomUUID() },
      }),
    onSuccess: (task) => navigate(`/task/${task.task_id}`),
  })
  async function copy() {
    try {
      await navigator.clipboard.writeText(
        steps.map((s, i) => `${i + 1}. ${maskSensitive(s)}`).join('\n'),
      )
      setCopied(true)
    } catch {
      setCopyError({ message_key: 'copyUnavailable' })
    }
  }
  return (
    <div className="mt-6">
      <div className="flex flex-wrap gap-3">
        <button className="btn-secondary" onClick={copy}>
          <Icon name="copy" size={17} />
          <T k={copied ? 'copied' : 'copySteps'} />
        </button>
        {allowSimplify && (
          <button
            disabled={simplify.isPending || !online}
            className="btn-secondary"
            onClick={() => simplify.mutate()}
          >
            {simplify.isPending ? <Spinner /> : <Icon name="spark" size={17} />}
            <T k="simplify" />
          </button>
        )}
        <Link to="/" className="btn-quiet">
          <T k="another" />
        </Link>
      </div>
      <p className="sr-only" role="status">
        {copied ? 'Copied' : ''}
      </p>
      {(simplify.error || copyError) && (
        <div className="mt-4">
          <ErrorMessage error={simplify.error || copyError} />
        </div>
      )}
    </div>
  )
}
function DocumentResult({ result }) {
  const id = result.task_id
  return (
    <>
      <PageHeading title="resultTitle" description="resultSub" />
      <div className="space-y-5" data-testid="document-sections">
        <Section title="facts" id="facts">
          <dl className="grid gap-3 sm:grid-cols-3">
            {result.facts.map((fact) => {
              const state = displayState(fact)
              return (
                <div
                  key={fact.field}
                  className={`min-w-0 rounded-control border p-4 ${state === 'verify_in_original' ? 'border-caution-line bg-caution-light' : 'border-line bg-canvas'}`}
                >
                  <dt className="mb-3 text-xs text-muted">
                    <T k={fact.field} />
                  </dt>
                  <dd>
                    {state === 'shown' ? (
                      <Link
                        to={`/task/${id}/source?fact=${fact.field}`}
                        className="inline-flex min-h-12 items-center gap-2 break-words text-lg font-semibold underline decoration-brand-200 underline-offset-4"
                      >
                        {maskSensitive(fact.value)}
                        <Icon name="document" size={15} />
                      </Link>
                    ) : (
                      <p
                        className={`text-sm font-medium ${state === 'verify_in_original' ? 'text-caution' : 'text-muted'}`}
                      >
                        <T
                          k={
                            state === 'not_found'
                              ? 'notFound'
                              : 'verifyOriginal'
                          }
                        />
                      </p>
                    )}
                    {state === 'verify_in_original' && (
                      <Link
                        to={`/task/${id}/source?fact=${fact.field}`}
                        className="text-link mt-2 text-xs"
                      >
                        <T k="viewSource" />
                      </Link>
                    )}
                  </dd>
                </div>
              )
            })}
          </dl>
          {!result.facts.length && (
            <p className="text-sm text-muted">
              <T k="notFound" />
            </p>
          )}
        </Section>
        <Section title="explanation" id="explanation">
          <p className="text-body leading-relaxed text-muted">
            {maskSensitive(result.summary)}
          </p>
        </Section>
        <Section title="nextSteps" id="next-steps">
          <Steps items={result.next_steps} />
        </Section>
        <Section title="verify" id="verify">
          <ul className="space-y-3">
            {[...result.verification_checks, ...result.warnings].map(
              (text, index) => (
                <li
                  className="flex gap-3 text-sm leading-relaxed text-muted"
                  key={index}
                >
                  <Icon name="info" size={18} className="mt-0.5 text-caution" />
                  <span>{maskSensitive(text)}</span>
                </li>
              ),
            )}
          </ul>
        </Section>
        <Section title="sources" id="sources">
          <p className="mb-4 text-xs text-muted">
            <T k="sourceNote" />
          </p>
          {result.citations.map((citation, index) => (
            <blockquote
              key={index}
              className="mb-3 border-l-2 border-brand-200 bg-canvas px-4 py-3"
            >
              <p className="text-sm leading-relaxed">{citation.excerpt}</p>
              <p className="mt-2 text-xs text-muted">
                <T k="page" /> {citation.source_page}
              </p>
            </blockquote>
          ))}
          {Boolean(result.citations.length) && (
            <Link to={`/task/${id}/source`} className="text-link text-sm">
              <Icon name="document" size={17} />
              <T k="viewSource" />
            </Link>
          )}
        </Section>
      </div>
      <ResultActions key={id} taskId={id} steps={result.next_steps} />
      <Feedback key={id} taskId={id} />
    </>
  )
}
function MessageResult({ result }) {
  const label = result.assessment_label,
    danger = label === 'ESCALATE',
    warning = label === 'CAUTION'
  return (
    <>
      <PageHeading title="message" />
      <div
        className={`rounded-card border p-6 sm:p-8 ${danger ? 'border-danger-line bg-danger-light text-danger' : warning ? 'border-caution-line bg-caution-light text-caution' : 'border-line bg-white text-ink'}`}
      >
        <div className="flex items-start gap-4">
          <Icon name={danger || warning ? 'warning' : 'info'} size={27} />
          <div>
            <h2 className="text-xl font-semibold">
              <T k={label} />
            </h2>
            <p className="mt-2 text-sm leading-relaxed">
              <T k="notFraudDecision" />
            </p>
            <p className="mt-4 text-sm font-semibold leading-relaxed">
              <T k="independent" />
            </p>
          </div>
        </div>
      </div>
      <div className="mt-5 space-y-5">
        <Section title="warningSignals">
          {result.warning_signals.length ? (
            <ul className="space-y-5">
              {result.warning_signals.map((signal, i) => (
                <li key={i}>
                  <h3 className="text-sm font-semibold">{signal.type}</h3>
                  <p className="mt-2 border-l-2 border-line pl-4 text-sm leading-relaxed text-muted">
                    {maskSensitive(signal.evidence_excerpt)}
                  </p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm leading-relaxed text-muted">
              <T k="noSignals" />
            </p>
          )}
        </Section>
        <Section title="nextSteps">
          <Steps items={result.next_steps} />
        </Section>
        <Section title="verify">
          <p className="text-sm leading-relaxed text-muted">
            {result.uncertainty}
          </p>
        </Section>
        {result.reference_links.length > 0 && (
          <Section title="resources">
            <ReferenceLinks links={result.reference_links} />
            <p className="mt-4 text-xs text-muted">
              <T k="resourceReview" />
            </p>
          </Section>
        )}
      </div>
      <ResultActions
        key={result.task_id}
        taskId={result.task_id}
        steps={result.next_steps}
        allowSimplify={false}
      />
      <Feedback key={result.task_id} taskId={result.task_id} />
    </>
  )
}
function AnswerResult({ result }) {
  const [reply, setReply] = useState(''),
    { i18n } = useTranslation(),
    navigate = useNavigate(),
    online = useOnline()
  const mutation = useMutation({
    mutationFn: () =>
      postTask('ask', {
        text: reply,
        parent_task_id: result.task_id,
        language: i18n.language,
      }),
    onSuccess: (task) => navigate(`/task/${task.task_id}`),
  })
  return (
    <>
      <PageHeading title="answerTitle" />
      {result.risk_route !== 'standard' && (
        <Alert kind="warning" className="mb-5">
          <T k="referral" />
        </Alert>
      )}
      <div className="space-y-5">
        <Section title="answer">
          <p className="text-body leading-relaxed text-muted">
            {maskSensitive(result.answer)}
          </p>
        </Section>
        {result.examples.length > 0 && (
          <Section title="examples">
            <ul className="space-y-3 text-sm leading-relaxed text-muted">
              {result.examples.map((example, index) => (
                <li key={index}>{maskSensitive(example)}</li>
              ))}
            </ul>
          </Section>
        )}
        <Section title="verification">
          <Steps items={result.verification_steps} />
          {result.citations.length > 0 && (
            <ReferenceLinks links={result.citations} />
          )}
        </Section>
        {result.clarifying_question && (
          <Section title="clarification">
            <p className="mb-4 text-sm leading-relaxed">
              {result.clarifying_question}
            </p>
            <form
              onSubmit={(e) => {
                e.preventDefault()
                mutation.mutate()
              }}
            >
              <label className="sr-only" htmlFor="clarification">
                <T k="clarification" />
              </label>
              <textarea
                id="clarification"
                rows={3}
                value={reply}
                maxLength={1000}
                onChange={(e) => setReply(e.target.value)}
                className="field"
              />
              <p className="mt-2 text-right text-xs text-muted">
                {reply.length} / 1,000
              </p>
              <button
                disabled={!reply.trim() || mutation.isPending || !online}
                className="btn-primary mt-4"
                type="submit"
              >
                {mutation.isPending && <Spinner />}
                <T k="reply" />
              </button>
              {mutation.error && <ErrorMessage error={mutation.error} />}
            </form>
          </Section>
        )}
      </div>
      <ResultActions
        key={result.task_id}
        taskId={result.task_id}
        steps={result.verification_steps}
      />
      <Feedback key={result.task_id} taskId={result.task_id} />
    </>
  )
}
function Processing({ task, onClear }) {
  const { t } = useTranslation(),
    [now, setNow] = useState(() => Date.now()),
    [error, setError] = useState(null)
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(timer)
  }, [])
  const stages = [
      'created',
      'scanning',
      'queued',
      'extracting',
      'analysing',
      'validating',
    ],
    current = Math.max(0, stages.indexOf(task.state))
  return (
    <div className="mx-auto max-w-xl py-8">
      <div className="mb-7 grid h-16 w-16 place-items-center rounded-2xl bg-brand-50 text-brand-600">
        <Icon name="spark" size={30} />
      </div>
      <PageHeading title="processing" description="processingIntro" />
      <div className="card">
        <ol className="space-y-5">
          {stages.map((stage, index) => (
            <li
              key={stage}
              aria-current={index === current ? 'step' : undefined}
              className={`flex items-center gap-4 text-sm ${index > current ? 'text-muted' : 'font-medium text-brand-800'}`}
            >
              <span
                className={`grid h-8 w-8 shrink-0 place-items-center rounded-full text-xs ${index === current ? 'bg-brand-700 text-white' : index < current ? 'bg-brand-100 text-brand-700' : 'border border-line bg-canvas'}`}
              >
                {index === current ? <Spinner /> : index + 1}
              </span>
              <T k={stage} />
            </li>
          ))}
        </ol>
        <p className="sr-only" role="status">
          {t(task.state)}
        </p>
      </div>
      {now - task.created_at > 30000 && (
        <Alert className="mt-5">
          <T k="slow" />
        </Alert>
      )}
      <button
        className="btn-quiet mt-5 w-full"
        onClick={() => onClear().catch(setError)}
      >
        <T k="cancelTask" />
      </button>
      {error && <ErrorMessage error={error} />}
    </div>
  )
}
export default function Task() {
  const { id } = useParams(),
    { data: task, error, isPending, refetch } = useTask(id),
    navigate = useNavigate()
  const [retrying, setRetrying] = useState(false),
    [retryError, setRetryError] = useState(null)
  async function clear() {
    await clearSession()
    navigate('/')
  }
  if (isPending)
    return (
      <Flow>
        <Loading />
      </Flow>
    )
  if (!task)
    return (
      <Flow>
        <BackLink />
        <PageHeading title="errorTitle" />
        <Alert kind="warning">
          <T k={error?.status === 404 ? 'unavailable' : 'errors.network'} />
        </Alert>
        {error?.status !== 404 && (
          <button className="btn-secondary mt-5" onClick={() => refetch()}>
            <T k="retry" />
          </button>
        )}
      </Flow>
    )
  if (terminalStates.includes(task.state) && task.state !== 'completed')
    return (
      <Flow>
        <BackLink />
        <PageHeading title="errorTitle" />
        <ErrorMessage error={task.error} />
        <div className="mt-6 flex flex-wrap gap-3">
          {task.error?.retryable && (
            <button
              disabled={retrying}
              className="btn-primary"
              onClick={async () => {
                setRetrying(true)
                setRetryError(null)
                try {
                  const body = task.retry_input
                  const next = await postTask(task.kind, {
                    ...body,
                    language: 'en',
                  })
                  navigate(`/task/${next.task_id}`)
                } catch (e) {
                  setRetryError(e)
                } finally {
                  setRetrying(false)
                }
              }}
            >
              {retrying && <Spinner />}
              <T k="retry" />
            </button>
          )}
          <Link to="/" className="btn-secondary">
            <T k="another" />
          </Link>
        </div>
        {retryError && <ErrorMessage error={retryError} />}
      </Flow>
    )
  return (
    <Flow>
      {task.state !== 'completed' ? (
        <>
          <Processing task={task} onClear={clear} />
          {error && <ErrorMessage error={error} />}
        </>
      ) : (
        <>
          <BackLink />
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-line bg-white px-3 py-2 text-xs text-muted">
            <Icon name="info" size={15} />
            <T k="sampleOnly" />
          </div>
          {task.result.language !== 'en' && (
            <Alert className="mb-4">
              <T k="shownEnglish" />
            </Alert>
          )}
          {task.kind === 'document' ? (
            <DocumentResult result={task.result} />
          ) : task.kind === 'message' ? (
            <MessageResult result={task.result} />
          ) : (
            <AnswerResult result={task.result} />
          )}
        </>
      )}
    </Flow>
  )
}
export function SourceView() {
  const { id } = useParams(),
    [search] = useSearchParams(),
    { data: task, isPending } = useTask(id),
    { data: content } = useBootstrap()
  const files = useApp((s) => s.files),
    [showImage, setShowImage] = useState(files.some((f) => f.isSample))
  if (isPending)
    return (
      <Flow>
        <Loading />
      </Flow>
    )
  if (!task?.result?.citations?.length)
    return (
      <Flow>
        <BackLink to={`/task/${id}`} label="back" />
        <PageHeading title="sourceTitle" />
        <Alert>
          <T k="unavailable" />
        </Alert>
      </Flow>
    )
  const citations = task.result.citations,
    fact = task.result.facts?.find((f) => f.field === search.get('fact')),
    selected = fact?.source_span || citations[0].source_span
  const text = citations[0].source_text || citations[0].excerpt
  const start = Math.max(0, selected?.start ?? 0),
    end = Math.min(text.length, selected?.end ?? text.length)
  return (
    <Flow wide>
      <BackLink to={`/task/${id}`} label="back" />
      <PageHeading title="sourceTitle" />
      <Alert className="mb-6">
        <T k="sourceNote" />
      </Alert>
      <div className="grid gap-6 md:grid-cols-2">
        <section className="card">
          {showImage && content ? (
            <>
              <p className="mb-4 text-xs text-muted">
                <T k="sample" /> · <T k="page" /> 1
              </p>
              <img
                src={
                  files.find((f) => f.isSample)?.url ||
                  content.sample_document.image
                }
                alt="Illustrative sample electricity bill"
                className="mx-auto max-h-[38rem] w-full object-contain"
                onError={() => setShowImage(false)}
              />
            </>
          ) : (
            <div className="py-12 text-center">
              <Icon
                name="document"
                size={36}
                className="mx-auto mb-5 text-brand-500"
              />
              <h2 className="text-lg font-semibold">
                <T k="sourceMissing" />
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-muted">
                <T k="sourceMissingText" />
              </p>
            </div>
          )}
        </section>
        <section className="card">
          <h2 className="mb-3 text-lg font-semibold">
            <T k="sourceText" />
          </h2>
          <p className="mb-5 text-xs text-muted">
            <T k="page" /> 1 <span className="mx-2">·</span>
            <T k="sourceLanguage" />
          </p>
          <blockquote className="whitespace-pre-wrap break-words border-l-2 border-brand-200 bg-canvas p-5 text-sm leading-loose">
            {text.slice(0, start)}
            <mark className="rounded bg-caution-line px-1 text-ink">
              {text.slice(start, end)}
            </mark>
            {text.slice(end)}
          </blockquote>
          <div className="mt-5">
            <Link className="btn-secondary" to={`/task/${id}`}>
              <T k="back" />
            </Link>
          </div>
        </section>
      </div>
    </Flow>
  )
}
