import { Component, useEffect } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import Layout from './components/Layout'
import Consent from './components/Consent'
import Home from './pages/Home'
import { DocumentCapture, DocumentReview } from './pages/Document'
import TaskInput from './pages/Inputs'
import Task, { SourceView } from './pages/Task'
import { Privacy, Help, Accessibility, NotFound } from './pages/Support'
import { useApp } from './lib/store'
import { T } from './components/ui'

function Gate({ children }) {
  const session = useApp((s) => s.session),
    setIntent = useApp((s) => s.setIntent),
    location = useLocation()
  useEffect(() => {
    if (!session) setIntent(location.pathname)
  }, [session, location.pathname, setIntent])
  return session ? children : <Home />
}
class ErrorBoundary extends Component {
  state = { error: false }
  static getDerivedStateFromError() {
    return { error: true }
  }
  render() {
    return this.state.error ? (
      <div className="mx-auto max-w-xl p-8">
        <h1 className="page-title">
          <T k="errorTitle" />
        </h1>
        <p className="my-6">
          <T k="errors.internal" />
        </p>
        <button
          className="btn-primary"
          onClick={() => window.location.assign('/')}
        >
          <T k="home" />
        </button>
      </div>
    ) : (
      this.props.children
    )
  }
}
export default function App() {
  const consentIntent = useApp((s) => s.intent)
  return (
    <ErrorBoundary>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route
            path="document"
            element={
              <Gate>
                <DocumentCapture />
              </Gate>
            }
          />
          <Route
            path="document/review"
            element={
              <Gate>
                <DocumentReview />
              </Gate>
            }
          />
          <Route
            path="message"
            element={
              <Gate>
                <TaskInput key="message" kind="message" />
              </Gate>
            }
          />
          <Route
            path="ask"
            element={
              <Gate>
                <TaskInput key="ask" kind="ask" />
              </Gate>
            }
          />
          <Route
            path="task/:id"
            element={
              <Gate>
                <Task />
              </Gate>
            }
          />
          <Route
            path="task/:id/source"
            element={
              <Gate>
                <SourceView />
              </Gate>
            }
          />
          <Route path="privacy" element={<Privacy />} />
          <Route path="help" element={<Help />} />
          <Route path="accessibility" element={<Accessibility />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
      <Consent key={consentIntent || 'closed'} />
    </ErrorBoundary>
  )
}
