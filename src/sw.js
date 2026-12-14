import {
  precacheAndRoute,
  createHandlerBoundToURL,
  cleanupOutdatedCaches,
} from 'workbox-precaching'
import { registerRoute, NavigationRoute } from 'workbox-routing'
// One service worker owns both network mocking and offline shell caching.
// This demo intentionally uses MSW in production as well as development.
importScripts('/mockServiceWorker.js')
precacheAndRoute(self.__WB_MANIFEST)
cleanupOutdatedCaches()
registerRoute(
  new NavigationRoute(createHandlerBoundToURL('/index.html'), {
    denylist: [/^\/v1\//, /^\/mock-uploads\//],
  }),
)
self.addEventListener('message', (event) => {
  if (event.data?.type === 'SKIP_WAITING') self.skipWaiting()
})
// Private inputs and API responses never enter the Cache API.
