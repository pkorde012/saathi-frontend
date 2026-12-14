import { create } from 'zustand'
const SESSION_KEY = 'saathi-session'
export const SESSION_IDLE_MS = 60 * 60 * 1000
function readSession() {
  try {
    const value = JSON.parse(sessionStorage.getItem(SESSION_KEY))
    if (
      value?.token &&
      value.expires_at > Date.now() &&
      Date.now() - value.last_active < SESSION_IDLE_MS
    )
      return value
    sessionStorage.removeItem(SESSION_KEY)
    sessionStorage.removeItem('saathi-demo-state')
  } catch {
    /* In-memory sessions still work without browser storage. */
  }
  return null
}
function saveSession(session) {
  try {
    if (session) sessionStorage.setItem(SESSION_KEY, JSON.stringify(session))
    else sessionStorage.removeItem(SESSION_KEY)
  } catch {
    /* Memory only. */
  }
}
export const useApp = create((set, get) => ({
  session: readSession(),
  intent: null,
  files: [],
  scenario: 'standard',
  messageDraft: '',
  questionDraft: '',
  notice: null,
  largeText: false,
  highContrast: false,
  setSession: (session) => {
    const next = { ...session, last_active: Date.now() }
    saveSession(next)
    set({ session: next })
  },
  touch: () => {
    const session = get().session
    if (session) {
      const next = { ...session, last_active: Date.now() }
      saveSession(next)
      set({ session: next })
    }
  },
  setIntent: (intent) => set({ intent }),
  setFiles: (files) => {
    const retained = new Set(files.map((f) => f.url))
    get().files.forEach((f) => {
      if (f.url?.startsWith('blob:') && !retained.has(f.url))
        URL.revokeObjectURL(f.url)
    })
    set({ files })
  },
  setScenario: (scenario) => set({ scenario }),
  setDraft: (name, value) => set({ [name]: value }),
  setNotice: (notice) => set({ notice }),
  setSetting: (name, value) => set({ [name]: value }),
  reset: (notice = null) => {
    saveSession(null)
    try {
      sessionStorage.removeItem('saathi-demo-state')
    } catch {
      /* Optional storage. */
    }
    get().files.forEach((item) => {
      if (item.url?.startsWith('blob:')) URL.revokeObjectURL(item.url)
    })
    set({
      session: null,
      intent: null,
      files: [],
      scenario: 'standard',
      messageDraft: '',
      questionDraft: '',
      notice,
    })
  },
}))
