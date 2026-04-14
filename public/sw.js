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
  let urlToOpen = notifData.url || '/'
  const clickedAction = event.action

  // If a button was clicked, find its URL from data.actions
  if (clickedAction && notifData.actions && notifData.actions.length > 0) {
    const match = notifData.actions.find((a) => a.action === clickedAction)
    if (match?.url) urlToOpen = match.url
  }

  // Ensure absolute URL
  if (urlToOpen && !urlToOpen.startsWith('http')) {
    urlToOpen = new URL(urlToOpen, self.location.origin).href
  }

  event.waitUntil(clients.openWindow(urlToOpen))
})
