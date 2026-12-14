import { describe, expect, it } from 'vitest'
import {
  displayState,
  hasSensitive,
  maskSensitive,
  pollInterval,
  safeUrl,
} from './safety'
import { validateSelection, MAX_BYTES } from './uploads'
describe('Sensitive content', () => {
  it.each([
    'OTP is 482917',
    'password: MySecret123',
    'Card: 4111 1111 1111 1111',
    'account number: 12345678901',
  ])('masks %s in echoed text', (value) => {
    expect(hasSensitive(value)).toBe(true)
    expect(maskSensitive(value)).toContain('[••••]')
    expect(maskSensitive(value)).not.toMatch(
      /482917|MySecret123|4111|12345678901/,
    )
  })
  it('preserves task-critical dates and amounts', () =>
    expect(maskSensitive('Pay ₹1,850 by 18 December 2026')).toBe(
      'Pay ₹1,850 by 18 December 2026',
    ))
  it('permits only https references', () => {
    expect(safeUrl('javascript:alert(1)')).toBeNull()
    expect(safeUrl('https://cybercrime.gov.in/')).toBe(
      'https://cybercrime.gov.in/',
    )
  })
})
describe('Field uncertainty', () => {
  const matched = {
    display_state: 'shown',
    value: '₹1,850',
    source_span: { start: 0, end: 6 },
    source_page: 1,
    confidence: 0.99,
  }
  it('never displays a critical value without a source match', () =>
    expect(displayState({ ...matched, source_span: null })).toBe('not_found'))
  it('requires original verification below the confidence floor', () =>
    expect(displayState({ ...matched, confidence: 0.4 })).toBe(
      'verify_in_original',
    ))
  it('keeps an explicit missing state', () =>
    expect(displayState({ ...matched, display_state: 'not_found' })).toBe(
      'not_found',
    ))
})
describe('Task polling', () => {
  it('polls at two seconds then five seconds after thirty seconds', () => {
    expect(pollInterval({ state: 'analysing' }, 29999, 0)).toBe(2000)
    expect(pollInterval({ state: 'analysing' }, 30000, 0)).toBe(5000)
  })
  it.each(['completed', 'rejected', 'failed_recoverable', 'failed'])(
    'stops at %s',
    (state) => expect(pollInterval({ state }, 40000, 0)).toBe(false),
  )
})
describe('Client-side upload limits', () => {
  it('rejects an unsupported type before an upload can begin', () =>
    expect(() => validateSelection([{ type: 'text/html', size: 100 }])).toThrow(
      'file_type_unsupported',
    ))
  it('checks aggregate size', () =>
    expect(() =>
      validateSelection(
        [{ type: 'image/png', size: MAX_BYTES / 2 + 1 }],
        [{ file: { size: MAX_BYTES / 2 } }],
      ),
    ).toThrow('file_too_large'))
  it('rejects more than five pages', () =>
    expect(() =>
      validateSelection(
        Array.from({ length: 6 }, () => ({ type: 'image/png', size: 1 })),
      ),
    ).toThrow('too_many_pages'))
})
