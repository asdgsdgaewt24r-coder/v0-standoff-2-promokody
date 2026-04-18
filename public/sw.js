// Force update — skip waiting and claim clients immediately
self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()))

self.addEventListener('push', (event) => {
  const data = event.data?.json() ?? {}
  const title = data.title || 'Уведомление'

  // actions at top level for showNotification (browser API)
  // actions in data.data for retrieval on click
  const notifActions = (data.actions || []).map((a) => ({
    action: a.action,
    title: a.title,
  }))

  const options = {
    body: data.body || '',
    icon: data.icon || '/icon-dark-32x32.png',
    badge: '/icon-dark-32x32.png',
    image: data.image || undefined,
    data: data.data || { url: '/' },
    actions: notifActions,
    tag: 'notification',
    requireInteraction: notifActions.length > 0,
  }

  event.waitUntil(self.registration.showNotification(title, options))
})

self.addEventListener('notificationclick', (event) => {
  event.notification.close()

  const notifData = event.notification.data || {}
  const clickedAction = event.action

  // Determine URL to open
  let urlToOpen = self.location.origin

  if (clickedAction) {
    // Button clicked — find URL from data.actions array
    const actions = notifData.actions || []
    const match = actions.find((a) => a.action === clickedAction)
    if (match && match.url) {
      urlToOpen = match.url
    } else {
      urlToOpen = notifData.url || self.location.origin
    }
  } else {
    // Main notification body clicked
    urlToOpen = notifData.url || self.location.origin
  }

  // Ensure absolute URL
  if (urlToOpen && !urlToOpen.startsWith('http')) {
    urlToOpen = new URL(urlToOpen, self.location.origin).href
  }

  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      // If page already open — focus it
      for (const client of clientList) {
        if (client.url === urlToOpen && 'focus' in client) {
          return client.focus()
        }
      }
      // Otherwise open new tab
      return clients.openWindow(urlToOpen)
    })
  )
})
