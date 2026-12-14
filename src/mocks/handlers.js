import { http, HttpResponse, delay } from 'msw'
import {
  bootstrap,
  CONSENT_VERSION,
  documentFixture,
  messageFixture,
  answerFixture,
  inferScenario,
} from './fixtures'
import { maskSensitive } from '../lib/safety'
const sessions = new Map(),
  documents = new Map(),
  tasks = new Map(),
  idempotency = new Map(),
  feedback = new Set()
const DEMO_STATE_KEY = 'saathi-demo-state'
// Only synthetic scenario metadata survives a reload, never user text or file bytes.
function persistDemoState() {
  try {
    const token = JSON.parse(sessionStorage.getItem('saathi-session'))?.token
    if (!token) return
    const ownedTasks = [...tasks.entries()]
      .filter(([, t]) => t.token === token)
      .map(([id, task]) => [
        id,
        {
          ...task,
          body: {
            upload_ids: task.body.upload_ids,
            upload_id: task.body.upload_id,
            language: task.language,
            scenario: task.body.scenario,
            prompt_id: task.body.prompt_id,
            parent_task_id: task.body.parent_task_id,
          },
        },
      ])
    const ownedDocuments = [...documents.entries()]
      .filter(([, d]) => d.token === token)
      .map(([id, d]) => [
        id,
        {
          token,
          content_type: d.content_type,
          size_bytes: d.size_bytes,
          page_count: d.page_count,
          uploaded: d.uploaded,
          committed: d.committed,
        },
      ])
    sessionStorage.setItem(
      DEMO_STATE_KEY,
      JSON.stringify({
        tasks: ownedTasks,
        documents: ownedDocuments,
        feedback: [...feedback].filter((id) => tasks.get(id)?.token === token),
      }),
    )
  } catch {
    /* Browser storage is optional; in-memory mocking continues. */
  }
}
try {
  const s = JSON.parse(sessionStorage.getItem('saathi-session'))
  if (s?.token) sessions.set(s.token, { ...s, count: 0 })
} catch {
  /* Node tests or blocked storage. */
}
try {
  const token = JSON.parse(sessionStorage.getItem('saathi-session'))?.token
  const saved = JSON.parse(sessionStorage.getItem(DEMO_STATE_KEY))
  if (token && saved) {
    for (const [id, task] of saved.tasks || [])
      if (task.token === token && Date.now() - task.created_at < 86400000) {
        const content = bootstrap(task.language)
        const sampleText =
          task.kind === 'message'
            ? content.message_examples.find((e) => e.id === task.scenario)?.text
            : content.prompts.find((p) => p.id === task.scenario)?.text
        tasks.set(id, {
          ...task,
          body: {
            ...task.body,
            text: maskSensitive(
              sampleText || 'Explain the details on this sample bill.',
            ),
          },
        })
      }
    for (const [id, d] of saved.documents || [])
      if (d.token === token) documents.set(id, d)
    for (const id of saved.feedback || []) if (tasks.has(id)) feedback.add(id)
  }
} catch {
  /* No private input is needed to rebuild deterministic sample results. */
}
const error = (code, status = 422, extra = {}) =>
  HttpResponse.json(
    {
      error_code: code,
      message_key: `errors.${code}`,
      retryable: status >= 500 || status === 429,
      request_id: crypto.randomUUID(),
      ...extra,
    },
    { status },
  )
function authorise(request) {
  const token = request.headers.get('Authorization')?.replace('Bearer ', '')
  const session = sessions.get(token)
  if (
    !session ||
    session.expires_at < Date.now() ||
    Date.now() - session.last_active > 3600000
  )
    return { response: error('session_expired', 401) }
  session.last_active = Date.now()
  return { token, session }
}
function checkQuota(session) {
  const now = Date.now()
  if (!session.quota_started_at || now - session.quota_started_at >= 60000) {
    session.quota_started_at = now
    session.count = 0
  }
  return session.count >= 20
    ? error('rate_limited', 429, { retry_after_s: Math.max(1, Math.ceil((60000 - (now - session.quota_started_at)) / 1000)) })
    : null
}
const stages = [
  'created',
  'scanning',
  'queued',
  'extracting',
  'analysing',
  'validating',
  'completed',
]
export function taskState(task, now = Date.now()) {
  const stage = Math.min(6, Math.floor((now - task.created_at) / 900))
  if (
    stage === 6 &&
    ['recoverable', 'rejected', 'failed'].includes(task.scenario)
  )
    return {
      recoverable: 'failed_recoverable',
      rejected: 'rejected',
      failed: 'failed',
    }[task.scenario]
  return stages[stage]
}
async function createTask(request, kind) {
  const auth = authorise(request)
  if (auth.response) return auth.response
  const body = await request.json()
  if (body.text?.length > (kind === 'message' ? 4000 : 1000))
    return error('input_too_long')
  if (kind !== 'document' && !body.text?.trim() && !body.upload_id)
    return error('unreadable_input')
  const key = request.headers.get('Idempotency-Key')
  if (!key) return error('idempotency_conflict', 409)
  const uniqueKey = `${auth.token}:${key}`,
    previous = idempotency.get(uniqueKey)
  if (previous)
    return previous.body === JSON.stringify(body)
      ? HttpResponse.json(
          { task_id: previous.id, state: taskState(tasks.get(previous.id)) },
          { status: 202 },
        )
      : error('idempotency_conflict', 409)
  const quotaError = checkQuota(auth.session)
  if (quotaError) return quotaError
  const uploads =
    kind === 'document'
      ? body.upload_ids
      : body.upload_id
        ? [body.upload_id]
        : []
  for (const id of uploads || []) {
    const d = documents.get(id)
    if (!d || d.token !== auth.token || !d.committed)
      return error('upload_not_ready')
  }
  if (kind === 'document') {
    if (!Array.isArray(uploads) || !uploads.length)
      return error('unreadable_input')
    if (uploads.reduce((sum, id) => sum + documents.get(id).page_count, 0) > 5)
      return error('too_many_pages')
    if (
      uploads.reduce((sum, id) => sum + documents.get(id).size_bytes, 0) >
      10 * 1024 * 1024
    )
      return error('file_too_large', 413)
  }
  if (
    body.parent_task_id &&
    tasks.get(body.parent_task_id)?.token !== auth.token
  )
    return error('not_found', 404)
  const task_id = `task_${crypto.randomUUID()}`
  let scenario =
    body.scenario || body.prompt_id || inferScenario(kind, body.text)
  if (
    scenario === 'recoverable' &&
    [...tasks.values()].some(
      (t) =>
        t.token === auth.token &&
        t.scenario === 'recoverable' &&
        JSON.stringify(t.body.upload_ids) === JSON.stringify(body.upload_ids),
    )
  )
    scenario = 'standard'
  const task = {
    task_id,
    token: auth.token,
    kind,
    language: ['en', 'hi', 'bn'].includes(body.language) ? body.language : 'en',
    scenario,
    created_at: Date.now(),
    request_id: `req_${crypto.randomUUID()}`,
    body: { ...body, text: maskSensitive(body.text || '') },
    simplify: Boolean(body.simplify),
  }
  tasks.set(task_id, task)
  auth.session.count++
  idempotency.set(uniqueKey, { body: JSON.stringify(body), id: task_id })
  persistDemoState()
  await delay(150)
  return HttpResponse.json({ task_id, state: 'created' }, { status: 202 })
}
export const handlers = [
  http.get('/v1/content/bootstrap', ({ request }) =>
    HttpResponse.json(
      bootstrap(new URL(request.url).searchParams.get('lang') || 'en'),
    ),
  ),
  http.get('/v1/health', () =>
    HttpResponse.json({ status: 'available', mode: 'demo' }),
  ),
  http.post('/v1/sessions', async ({ request }) => {
    const { consent } = await request.json()
    if (!consent?.adult || !consent?.processing)
      return error('consent_required')
    if (consent.version !== CONSENT_VERSION)
      return error('consent_version_unknown')
    const token = `anon_${crypto.randomUUID()}`
    const session = {
      token,
      expires_at: Date.now() + 86400000,
      last_active: Date.now(),
      consent_version: CONSENT_VERSION,
      consent,
      count: 0,
    }
    sessions.set(token, session)
    return HttpResponse.json(
      {
        token,
        expires_at: session.expires_at,
        consent_version: CONSENT_VERSION,
      },
      { status: 201 },
    )
  }),
  http.delete('/v1/sessions/current', ({ request }) => {
    const auth = authorise(request)
    if (auth.response) return auth.response
    for (const [id, item] of tasks)
      if (item.token === auth.token) {
        tasks.delete(id)
        feedback.delete(id)
      }
    for (const [id, item] of documents)
      if (item.token === auth.token) documents.delete(id)
    for (const [key] of idempotency)
      if (key.startsWith(`${auth.token}:`)) idempotency.delete(key)
    sessions.delete(auth.token)
    try {
      sessionStorage.removeItem(DEMO_STATE_KEY)
    } catch {
      /* Memory was cleared above. */
    }
    return HttpResponse.json(
      { deletion_job_id: `demo_delete_${crypto.randomUUID().slice(0, 8)}` },
      { status: 202 },
    )
  }),
  http.post('/v1/documents', async ({ request }) => {
    const auth = authorise(request)
    if (auth.response) return auth.response
    const body = await request.json()
    if (
      !['image/jpeg', 'image/png', 'application/pdf'].includes(
        body.content_type,
      )
    )
      return error('file_type_unsupported', 415)
    if (body.size_bytes > 10 * 1024 * 1024) return error('file_too_large', 413)
    if (body.page_count > 5) return error('too_many_pages')
    const id = `upload_${crypto.randomUUID()}`
    documents.set(id, {
      ...body,
      token: auth.token,
      uploaded: false,
      committed: false,
    })
    return HttpResponse.json(
      {
        upload_id: id,
        upload_url: `/mock-uploads/${id}`,
        expires_at: Date.now() + 600000,
      },
      { status: 201 },
    )
  }),
  http.put('/mock-uploads/:id', async ({ request, params }) => {
    const auth = authorise(request)
    if (auth.response) return auth.response
    const item = documents.get(params.id)
    if (!item || item.token !== auth.token) return error('not_found', 404)
    // Consume and discard the bytes. There is no real upload or storage service.
    await request.arrayBuffer()
    item.uploaded = true
    return new HttpResponse(null, { status: 200 })
  }),
  http.post('/v1/documents/:id/commit', ({ request, params }) => {
    const auth = authorise(request)
    if (auth.response) return auth.response
    const item = documents.get(params.id)
    if (!item || item.token !== auth.token) return error('not_found', 404)
    if (!item.uploaded) return error('upload_incomplete', 409)
    item.committed = true
    persistDemoState()
    return HttpResponse.json(
      { upload_id: params.id, state: 'scanning' },
      { status: 202 },
    )
  }),
  http.get('/v1/documents/:id', ({ request, params }) => {
    const auth = authorise(request)
    if (auth.response) return auth.response
    const item = documents.get(params.id)
    if (!item || item.token !== auth.token) return error('not_found', 404)
    return HttpResponse.json({
      upload_id: params.id,
      state: item.committed ? 'ready' : 'scanning',
    })
  }),
  ...['document', 'message', 'ask'].map((kind) =>
    http.post(`/v1/tasks/${kind}`, ({ request }) => createTask(request, kind)),
  ),
  http.get('/v1/tasks/:id', ({ request, params }) => {
    const auth = authorise(request)
    if (auth.response) return auth.response
    const task = tasks.get(params.id)
    if (!task || task.token !== auth.token) return error('not_found', 404)
    const state = taskState(task)
    const result =
      state === 'completed'
        ? {
            document: documentFixture,
            message: messageFixture,
            ask: answerFixture,
          }[task.kind](task)
        : undefined
    return HttpResponse.json({
      task_id: task.task_id,
      kind: task.kind,
      state,
      created_at: task.created_at,
      progress_key: state,
      ...(result ? { result } : {}),
      ...(['failed_recoverable', 'failed', 'rejected'].includes(state)
        ? {
            retry_input: task.body,
            error: {
              error_code:
                state === 'rejected' ? 'file_unsafe' : 'provider_unavailable',
              message_key:
                state === 'rejected'
                  ? 'errors.file_unsafe'
                  : 'errors.provider_unavailable',
              retryable: state === 'failed_recoverable',
            },
          }
        : {}),
    })
  }),
  http.post('/v1/tasks/:id/simplify', async ({ request, params }) => {
    const auth = authorise(request)
    if (auth.response) return auth.response
    const original = tasks.get(params.id)
    if (!original || original.token !== auth.token)
      return error('not_found', 404)
    const key = request.headers.get('Idempotency-Key')
    if (!key) return error('idempotency_conflict', 409)
    const uniqueKey = `${auth.token}:${key}`
    if (idempotency.has(uniqueKey))
      return HttpResponse.json(
        { task_id: idempotency.get(uniqueKey).id, state: 'created' },
        { status: 202 },
      )
    const quotaError = checkQuota(auth.session)
    if (quotaError) return quotaError
    const id = `task_${crypto.randomUUID()}`
    tasks.set(id, {
      ...original,
      task_id: id,
      request_id: `req_${crypto.randomUUID()}`,
      simplify: true,
      created_at: Date.now(),
    })
    auth.session.count++
    idempotency.set(uniqueKey, { id })
    persistDemoState()
    return HttpResponse.json({ task_id: id, state: 'created' }, { status: 202 })
  }),
  http.post('/v1/tasks/:id/feedback', async ({ request, params }) => {
    const auth = authorise(request)
    if (auth.response) return auth.response
    if (tasks.get(params.id)?.token !== auth.token)
      return error('not_found', 404)
    const body = await request.json()
    if (body.comment?.length > 500) return error('input_too_long')
    if (feedback.has(params.id)) return error('feedback_exists', 409)
    feedback.add(params.id)
    persistDemoState()
    return HttpResponse.json({ recorded: true }, { status: 201 })
  }),
  http.post('/v1/requests', async ({ request }) => {
    const auth = authorise(request)
    if (auth.response) return auth.response
    const body = await request.json()
    if (
      !body.text?.trim() ||
      body.text.length > 1000 ||
      !['correction', 'deletion'].includes(body.type)
    )
      return error('input_too_long')
    return HttpResponse.json(
      { request_ref: `demo_req_${crypto.randomUUID().slice(0, 8)}` },
      { status: 201 },
    )
  }),
]
export function resetMockState() {
  sessions.clear()
  documents.clear()
  tasks.clear()
  idempotency.clear()
  feedback.clear()
}
