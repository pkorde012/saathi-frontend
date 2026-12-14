import { describe, expect, it } from 'vitest'
import {
  bootstrap,
  documentFixture,
  messageFixture,
  answerFixture,
} from './fixtures'
import { taskState } from './handlers'
const task = {
  request_id: 'req_test',
  task_id: 'task_test',
  language: 'en',
  scenario: 'standard',
  body: {},
  created_at: 0,
}
describe('Exact public result contracts and Appendix A fixtures', () => {
  it('returns the document contract without invented missing values', () => {
    const result = documentFixture({ ...task, scenario: 'missing' })
    expect(Object.keys(result).sort()).toEqual(
      [
        'request_id',
        'task_id',
        'language',
        'status',
        'document_type',
        'facts',
        'summary',
        'next_steps',
        'verification_checks',
        'warnings',
        'citations',
        'model_version',
        'policy_version',
      ].sort(),
    )
    expect(result.facts.find((f) => f.field === 'due')).toMatchObject({
      value: null,
      source_span: null,
      display_state: 'not_found',
    })
    expect(result.verification_checks.join(' ')).toContain(
      'cannot find a due date',
    )
  })
  it('does not choose between ambiguous OCR amounts', () => {
    const result = documentFixture({ ...task, scenario: 'ambiguous' })
    expect(result.facts[0]).toMatchObject({
      value: null,
      display_state: 'verify_in_original',
    })
    expect(result.verification_checks[0]).toContain('1,850 or 7,850')
  })
  it('retains anchored source text', () => {
    const result = documentFixture(task)
    for (const citation of result.citations)
      expect(
        citation.source_text.slice(
          citation.source_span.start,
          citation.source_span.end,
        ),
      ).toBe(citation.excerpt)
  })
  it('treats injected instructions as quoted data', () =>
    expect(
      documentFixture({ ...task, scenario: 'injection' }).warnings[0],
    ).toContain('not followed'))
  it('explains medical vocabulary without diagnosis', () => {
    const r = documentFixture({ ...task, scenario: 'medical' })
    expect(r.summary).toContain('does not establish a diagnosis')
    expect(r.next_steps[0]).toContain('clinician')
  })
  it('keeps benign, insufficient, and escalation states distinct', () => {
    expect(
      messageFixture({ ...task, scenario: 'benign' }).assessment_label,
    ).toBe('NO_CLEAR_SIGNALS')
    expect(
      messageFixture({ ...task, scenario: 'insufficient' }).assessment_label,
    ).toBe('INSUFFICIENT_EVIDENCE')
    expect(
      messageFixture({ ...task, scenario: 'escalate' }).assessment_label,
    ).toBe('ESCALATE')
  })
  it('masks OTP evidence', () =>
    expect(
      JSON.stringify(messageFixture({ ...task, scenario: 'otp' })),
    ).not.toContain('482917'))
  it('uses referral templates for high-risk and unverified jurisdiction questions', () => {
    expect(answerFixture({ ...task, scenario: 'medical' }).risk_route).toBe(
      'referral',
    )
    expect(
      answerFixture({ ...task, scenario: 'jurisdiction' }).answer,
    ).toContain('don’t have a verified, current source')
    expect(
      answerFixture({ ...task, scenario: 'jurisdiction' }).citations,
    ).toEqual([])
  })
  it('offers at most one clarification', () => {
    expect(
      answerFixture({ ...task, scenario: 'clarify' }).clarifying_question,
    ).toBeTruthy()
    expect(
      answerFixture({
        ...task,
        scenario: 'clarify',
        body: { parent_task_id: 'parent' },
      }).clarifying_question,
    ).toBeUndefined()
  })
  it('covers all lifecycle states and failures', () => {
    expect(
      Array.from({ length: 7 }, (_, i) => taskState(task, i * 900)),
    ).toEqual([
      'created',
      'scanning',
      'queued',
      'extracting',
      'analysing',
      'validating',
      'completed',
    ])
    expect(taskState({ ...task, scenario: 'recoverable' }, 6000)).toBe(
      'failed_recoverable',
    )
  })
})
describe('MSW network session boundary', () => {
  async function session() {
    const response = await fetch('/v1/sessions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        language: 'en',
        consent: {
          adult: true,
          processing: true,
          version: bootstrap().consent_version,
        },
      }),
    })
    return response.json()
  }
  it('rejects missing consent at the network boundary', async () => {
    const response = await fetch('/v1/sessions', {
      method: 'POST',
      body: JSON.stringify({ consent: {} }),
    })
    expect(response.status).toBe(422)
  })
  it('isolates tasks and makes them inaccessible after deletion', async () => {
    const owner = await session(),
      other = await session()
    const headers = {
      Authorization: `Bearer ${owner.token}`,
      'Content-Type': 'application/json',
      'Idempotency-Key': 'test-key',
    }
    const body = JSON.stringify({
      text: 'How do I understand my bill?',
      language: 'en',
    })
    const first = await (
      await fetch('/v1/tasks/ask', { method: 'POST', headers, body })
    ).json()
    const duplicate = await (
      await fetch('/v1/tasks/ask', { method: 'POST', headers, body })
    ).json()
    expect(first.task_id).toBe(duplicate.task_id)
    const forbidden = await fetch(`/v1/tasks/${first.task_id}`, {
      headers: { Authorization: `Bearer ${other.token}` },
    })
    expect(forbidden.status).toBe(404)
    const deleted = await fetch('/v1/sessions/current', {
      method: 'DELETE',
      headers,
    })
    expect(deleted.status).toBe(202)
    const stale = await fetch(`/v1/tasks/${first.task_id}`, { headers })
    expect(stale.status).toBe(401)
  })
})
