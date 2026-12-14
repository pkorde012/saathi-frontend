import { useSyncExternalStore } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import { api } from './api'
import { useApp } from './store'
import { isConnected, subscribeConnection } from './connection'
export function useBootstrap() {
  const { i18n } = useTranslation()
  return useQuery({
    queryKey: ['bootstrap', i18n.language],
    queryFn: () => api(`/content/bootstrap?lang=${i18n.language}`),
    staleTime: Infinity,
    networkMode: 'always',
  })
}
export function useOnline() {
  // React rechecks the snapshot after subscribing, covering a connection change
  // between the first render and effect registration during an offline reload.
  return useSyncExternalStore(subscribeConnection, isConnected, () => true)
}
export function useBegin() {
  const navigate = useNavigate()
  return (path) => {
    if (useApp.getState().session) navigate(path)
    else useApp.getState().setIntent(path)
  }
}
