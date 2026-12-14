const credentialPatterns = [
  /\b(?:otp|one[ -]?time(?: password| code)?|verification code|pin|password|passcode|cvv|ओटीपी|पासवर्ड|ওটিপি|পাসওয়ার্ড)\s*(?:is|:|=|है|হল)?\s*[\p{L}\p{N}@!#$%*_-]{3,32}/giu,
  /\b(?:\d[ -]?){12,19}\b/g,
  /\b(?:account|a\/c|खाता|অ্যাকাউন্ট)(?:\s*(?:number|no\.?))?\s*[:=-]?\s*\d[\d -]{4,24}/giu,
  /\b\d{6,8}\b/g,
]
export function maskSensitive(text = '') {
  return credentialPatterns.reduce(
    (value, pattern) => value.replace(pattern, '[••••]'),
    String(text),
  )
}
export function hasSensitive(text = '') {
  return maskSensitive(text) !== text
}
export function safeUrl(value) {
  try {
    const url = new URL(value)
    return url.protocol === 'https:' ? url.href : null
  } catch {
    return null
  }
}
export const terminalStates = [
  'completed',
  'rejected',
  'failed_recoverable',
  'failed',
]
export function pollInterval(task, now = Date.now(), startedAt = now) {
  if (task && terminalStates.includes(task.state)) return false
  return now - startedAt >= 30_000 ? 5_000 : 2_000
}
export function displayState(fact) {
  if (
    fact.display_state === 'not_found' ||
    !fact.source_span ||
    !fact.source_page
  )
    return 'not_found'
  if (fact.display_state === 'verify_in_original' || fact.confidence < 0.8)
    return 'verify_in_original'
  return fact.value == null ? 'not_found' : 'shown'
}
