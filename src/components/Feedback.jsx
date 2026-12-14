import { useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import { api } from '../lib/api'
import { useOnline } from '../lib/hooks'
import { maskSensitive } from '../lib/safety'
import { T, Icon, ErrorMessage, Spinner } from './ui'

export default function Feedback({ taskId }) {
  const [expanded, setExpanded] = useState(false),
    [category, setCategory] = useState('clarity'),
    [comment, setComment] = useState('')
  const online = useOnline()
  const mutation = useMutation({
    mutationFn: (helpful) =>
      api(`/tasks/${taskId}/feedback`, {
        method: 'POST',
        body: {
          helpful,
          category: helpful ? undefined : category,
          comment: maskSensitive(comment).slice(0, 500),
        },
      }),
  })
  if (mutation.isSuccess)
    return (
      <div
        className="mt-8 rounded-card border border-line bg-white p-6 text-sm text-muted"
        role="status"
      >
        <T k="feedbackThanks" />
      </div>
    )
  return (
    <section className="mt-8 rounded-card border border-line bg-white p-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-sm font-semibold">
          <T k="feedbackTitle" />
        </h2>
        <div className="flex flex-wrap gap-2">
          <button
            disabled={mutation.isPending || !online}
            className="btn-secondary"
            onClick={() => mutation.mutate(true)}
          >
            <T k="yes" />
          </button>
          <button
            disabled={mutation.isPending}
            className="btn-secondary"
            onClick={() => setExpanded(true)}
          >
            <T k="no" />
          </button>
          <button
            className="btn-quiet text-xs"
            onClick={() => {
              setCategory('accuracy')
              setExpanded(true)
            }}
          >
            <Icon name="warning" size={16} />
            <T k="report" />
          </button>
        </div>
      </div>
      {expanded && (
        <form
          className="mt-5 space-y-4 border-t border-line pt-5"
          onSubmit={(e) => {
            e.preventDefault()
            mutation.mutate(false)
          }}
        >
          <label
            className="block text-sm font-medium"
            htmlFor="feedback-category"
          >
            <T k="feedbackCategory" />
          </label>
          <select
            className="field"
            id="feedback-category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            {['accuracy', 'translation', 'clarity'].map((value) => (
              <option key={value} value={value}>
                {value === 'accuracy'
                  ? 'Incorrect information'
                  : value === 'translation'
                    ? 'Translation issue'
                    : 'Hard to understand'}
              </option>
            ))}
          </select>
          <label className="block text-sm" htmlFor="feedback-comment">
            <T k="feedbackComment" />
          </label>
          <textarea
            className="field"
            id="feedback-comment"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            maxLength={500}
            rows={3}
            aria-describedby="feedback-count"
          />
          <p
            id="feedback-count"
            className="text-right text-xs tabular-nums text-muted"
          >
            {comment.length} / 500
          </p>
          <button
            disabled={mutation.isPending || !online}
            className="btn-primary"
            type="submit"
          >
            {mutation.isPending && <Spinner />}
            <T k="sendFeedback" />
          </button>
        </form>
      )}
      {mutation.error && (
        <div className="mt-4">
          <ErrorMessage error={mutation.error} />
        </div>
      )}
    </section>
  )
}
