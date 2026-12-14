import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { QueryClientProvider } from '@tanstack/react-query'
import { MemoryRouter } from 'react-router-dom'
import { expect, it } from 'vitest'
import App from '../App'
import { queryClient } from '../lib/api'
import { useApp } from '../lib/store'

it('gates tasks behind both required consent choices and stores the token only in session storage', async () => {
  const user = userEvent.setup()
  render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter
        future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
      >
        <App />
      </MemoryRouter>
    </QueryClientProvider>,
  )
  await user.click(screen.getByRole('button', { name: /Explain a document/ }))
  const dialog = await screen.findByRole('dialog', { name: 'Before we start' })
  const next = within(dialog).getByRole('button', { name: 'Continue' })
  expect(next).toBeDisabled()
  const checks = within(dialog).getAllByRole('checkbox')
  expect(checks).toHaveLength(4)
  expect(checks[2]).not.toBeChecked()
  expect(checks[3]).not.toBeChecked()
  await user.click(checks[0])
  expect(next).toBeDisabled()
  await user.click(checks[1])
  await waitFor(() => expect(next).toBeEnabled())
  await user.click(next)
  await waitFor(() =>
    expect(useApp.getState().session?.token).toMatch(/^anon_/),
  )
  expect(sessionStorage.getItem('saathi-session')).toContain('anon_')
  expect(JSON.stringify(localStorage)).not.toContain('anon_')
  expect(document.cookie).toBe('')
})
