import { useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { prepareFiles } from '../lib/uploads'
import { T, Icon, ErrorMessage, Spinner } from './ui'

export default function FilePicker({
  onFiles,
  existing = [],
  screenshot = false,
  replacement = false,
  compact = false,
}) {
  const picker = useRef(null),
    camera = useRef(null)
  const [busy, setBusy] = useState(false),
    [error, setError] = useState(null),
    [dragging, setDragging] = useState(false)
  const { t } = useTranslation()
  async function accept(files) {
    if (!files?.length || busy) return
    setBusy(true)
    setError(null)
    try {
      const pages = await prepareFiles(files, existing)
      onFiles(pages)
    } catch (e) {
      setError(e)
    } finally {
      setBusy(false)
      if (picker.current) picker.current.value = ''
      if (camera.current) camera.current.value = ''
    }
  }
  return (
    <div>
      <input
        ref={picker}
        type="file"
        multiple={!replacement && !screenshot}
        accept={
          screenshot
            ? 'image/jpeg,image/png'
            : 'image/jpeg,image/png,application/pdf'
        }
        className="hidden"
        aria-label={t('upload')}
        onChange={(e) => accept(e.target.files)}
      />
      <input
        ref={camera}
        type="file"
        accept="image/jpeg,image/png"
        capture="environment"
        className="hidden"
        aria-label={t('camera')}
        onChange={(e) => accept(e.target.files)}
      />
      {!screenshot && !replacement && !compact && (
        <div
          onDragOver={(e) => {
            e.preventDefault()
            setDragging(true)
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault()
            setDragging(false)
            accept(e.dataTransfer.files)
          }}
          className={`rounded-card border-2 border-dashed p-8 text-center sm:p-12 ${dragging ? 'border-brand-600 bg-brand-100' : 'border-brand-200 bg-brand-50/40'}`}
        >
          <span className="mx-auto mb-5 grid h-16 w-16 place-items-center rounded-2xl border border-brand-100 bg-white text-brand-600">
            <Icon name="upload" size={28} />
          </span>
          <p className="text-lg font-semibold">
            <T k="dropTitle" />
          </p>
          <p className="mt-2 text-sm text-muted">
            <T k="dropSub" />
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              disabled={busy}
              className="btn-primary"
              onClick={() => picker.current.click()}
            >
              {busy ? <Spinner /> : <Icon name="upload" size={18} />}
              <T k="upload" />
            </button>
            <button
              type="button"
              disabled={busy}
              className="btn-secondary"
              onClick={() => camera.current.click()}
            >
              <Icon name="camera" size={18} />
              <T k="camera" />
            </button>
          </div>
        </div>
      )}
      {(screenshot || replacement || compact) && (
        <button
          type="button"
          disabled={busy}
          className="btn-secondary"
          onClick={() => picker.current.click()}
        >
          {busy ? <Spinner /> : <Icon name="plus" size={18} />}
          <T k={replacement ? 'retake' : compact ? 'addPage' : 'screenshot'} />
        </button>
      )}
      {!replacement && (
        <p className="mt-4 text-center text-xs leading-relaxed text-muted">
          <T k="uploadLimits" />
        </p>
      )}
      {error && (
        <div className="mt-4">
          <ErrorMessage error={error} />
        </div>
      )}
    </div>
  )
}
