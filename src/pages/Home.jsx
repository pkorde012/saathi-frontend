import { Link } from 'react-router-dom'
import { useBegin, useBootstrap, useOnline } from '../lib/hooks'
import { T, Icon, ErrorMessage } from '../components/ui'

export default function Home() {
  const begin = useBegin(),
    online = useOnline()
  const { data, error, refetch } = useBootstrap()
  const sample = data?.sample_document
  return (
    <>
      <div className="page-shell pb-10 pt-6 sm:pb-12 sm:pt-8">
        <section
          className="grid items-center gap-10 rounded-panel border border-line bg-white p-6 sm:p-10 lg:grid-cols-[1.08fr_0.92fr] lg:gap-16 lg:p-12"
          aria-labelledby="home-title"
        >
          <div>
            <p className="eyebrow mb-5 flex items-center gap-2">
              <span className="h-px w-6 bg-brand-500" />
              <T k="heroEyebrow" />
            </p>
            <h1
              id="home-title"
              className="whitespace-pre-line text-4xl font-semibold leading-[1.12] tracking-[-0.045em] text-brand-900 sm:text-5xl lg:text-[3.8rem]"
            >
              <T k="heroTitle" />
            </h1>
            <p className="mt-6 max-w-lg text-body text-muted">
              <T k="heroDescription" />
            </p>
            <div className="mt-7 flex flex-wrap gap-x-6 gap-y-3 text-sm font-medium text-brand-700">
              {[
                ['heart', 'free'],
                ['lock', 'noSignup'],
                ['globe', 'ownLanguage'],
              ].map(([icon, key]) => (
                <span key={key} className="flex items-center gap-2">
                  <Icon name={icon} size={16} />
                  <T k={key} />
                </span>
              ))}
            </div>
          </div>
          <div className="relative ml-auto hidden w-full max-w-lg rounded-panel border border-brand-100 bg-brand-50 p-5 sm:p-8 lg:block">
            <div className="mb-5 flex items-center justify-between">
              <p className="text-xs font-medium text-brand-700">
                <T k="sample" />
              </p>
              <Icon name="spark" size={20} className="text-brand-500" />
            </div>
            <div className="relative rounded-xl border border-line bg-white p-6 shadow-soft sm:mr-8">
              <div className="mb-5 flex items-center gap-3 border-b border-line pb-4">
                <span className="grid h-9 w-9 place-items-center rounded-lg bg-brand-50 text-brand-600">
                  <Icon name="document" size={20} />
                </span>
                <div>
                  <p className="text-sm font-semibold">
                    {sample?.provider || <T k="sample" />}
                  </p>
                  <div
                    className="mt-1 h-1.5 w-24 rounded-full bg-line"
                    aria-hidden="true"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-5">
                <div>
                  <p className="mb-2 text-xs text-muted">
                    <T k="amount" />
                  </p>
                  <p className="inline-block rounded bg-caution-light px-2 py-1 text-2xl font-semibold tracking-tight">
                    {sample?.amount || '—'}
                  </p>
                </div>
                <div>
                  <p className="mb-2 text-xs text-muted">
                    <T k="due" />
                  </p>
                  <p className="text-sm font-medium leading-relaxed">
                    {sample?.due || '—'}
                  </p>
                </div>
              </div>
              <div className="mt-6 space-y-2.5" aria-hidden="true">
                <div className="h-1.5 w-full rounded-full bg-line/70" />
                <div className="h-1.5 w-4/5 rounded-full bg-line/70" />
                <div className="h-1.5 w-3/5 rounded-full bg-line/70" />
              </div>
            </div>
            <div className="relative -mt-2 ml-4 rounded-xl border border-brand-200 bg-white p-5 shadow-soft sm:ml-10">
              <p className="mb-2 flex items-center gap-2 text-sm font-semibold text-brand-700">
                <Icon name="spark" size={18} />
                <T k="explained" />
              </p>
              <p className="text-sm leading-relaxed text-muted">
                {sample?.explanation || <T k="sampleCaption" />}
              </p>
            </div>
          </div>
        </section>
        <section
          id="tasks"
          className="pt-10 sm:pt-12"
          aria-labelledby="task-title"
        >
          <div className="mb-7">
            <h2
              id="task-title"
              className="text-2xl font-semibold tracking-tight text-brand-900"
            >
              <T k="start" />
            </h2>
            <p className="mt-2 text-sm text-muted">
              <T k="startSub" />
            </p>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {[
              ['document', 'document'],
              ['message', 'message'],
              ['ask', 'question'],
            ].map(([key, icon], index) => (
              <button
                key={key}
                onClick={() => begin(`/${key}`)}
                disabled={!online}
                className={`group grid min-w-0 grid-cols-[auto_minmax(0,1fr)] content-start items-start gap-x-4 gap-y-3 rounded-card border bg-white p-6 text-left shadow-soft transition-colors disabled:opacity-50 sm:gap-x-5 sm:p-8 ${index === 0 ? 'border-brand-200 hover:border-brand-500' : 'border-line hover:border-brand-200'}`}
              >
                <span
                  className={`row-span-3 grid h-12 w-12 place-items-center rounded-xl ${index === 0 ? 'bg-brand-700 text-white' : index === 1 ? 'bg-caution-light text-caution' : 'bg-brand-50 text-brand-600'}`}
                >
                  <Icon name={icon} size={25} />
                </span>
                <h3 className="pt-1 text-lg font-semibold tracking-tight text-brand-900">
                  <T k={key} />
                </h3>
                <p className="text-sm leading-relaxed text-muted">
                  <T k={`${key}Desc`} />
                </p>
                <span className="mt-2 w-fit border-b border-brand-200 pb-1 text-sm font-semibold text-brand-700 group-hover:border-brand-600">
                  <T
                    k={
                      key === 'document'
                        ? 'upload'
                        : key === 'message'
                          ? 'checkNow'
                          : 'askNow'
                    }
                  />
                </span>
              </button>
            ))}
          </div>
          {error && (
            <div className="mt-4">
              <ErrorMessage error={error} onRetry={refetch} />
            </div>
          )}
        </section>
      </div>
      <section className="border-y border-line bg-white">
        <div className="page-shell py-10 sm:py-12">
          <h2 className="text-center text-2xl font-semibold tracking-tight text-brand-900">
            <T k="howTitle" />
          </h2>
          <div className="mt-9 grid gap-8 md:grid-cols-3">
            {[
              ['document', 'how1', 'how1Desc'],
              ['book', 'how2', 'how2Desc'],
              ['spark', 'how3', 'how3Desc'],
            ].map(([icon, title, description]) => (
              <div key={title} className="flex gap-4">
                <span className="mt-1 text-brand-500">
                  <Icon name={icon} size={24} />
                </span>
                <div>
                  <h3 className="mb-2 text-sm font-semibold">
                    <T k={title} />
                  </h3>
                  <p className="text-sm leading-relaxed text-muted">
                    <T k={description} />
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className="page-shell py-8 sm:py-10">
        <div className="flex flex-col items-start justify-between gap-5 rounded-card bg-brand-50 p-6 sm:flex-row sm:items-center sm:p-8">
          <div className="flex items-start gap-4">
            <span className="mt-1 text-brand-600">
              <Icon name="lock" size={26} />
            </span>
            <div>
              <h2 className="text-lg font-semibold text-brand-900">
                <T k="privacyTitle" />
              </h2>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">
                <T k="privacyTeaser" />
              </p>
            </div>
          </div>
          <Link to="/privacy" className="text-link shrink-0 text-sm">
            <T k="privacyRead" />
          </Link>
        </div>
      </section>
    </>
  )
}
