// Force update — skip waiting and claim clients immediately
self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()))

self.addEventListener('push', (event) => {
  const data = event.data?.json() ?? {}
  const title = data.title || 'Уведомление'
  const options = {
    body: data.body || '',
    icon: data.icon || '/icon-dark-32x32.png',
    badge: '/icon-dark-32x32.png',
    data: data.data || { url: '/' },
    actions: data.actions || [],
    tag: 'notification',
    requireInteraction: false,
  }

  event.waitUntil(self.registration.showNotification(title, options))
})

self.addEventListener('notificationclick', (event) => {
  event.notification.close()

  // Determine URL: check if clicked action has its own URL
  let urlToOpen = event.notification.data?.url || '/'
  const clickedAction = event.action

  if (clickedAction && event.notification.data?.actions) {
    const match = event.notification.data.actions.find((a) => a.action === clickedAction)
    if (match) urlToOpen = match.action
  }

  // Make sure URL is absolute
  if (urlToOpen && !urlToOpen.startsWith('http')) {
    urlToOpen = new URL(urlToOpen, self.location.origin).href
  }

  // Always open new window/tab — most reliable across all browsers
  event.waitUntil(clients.openWindow(urlToOpen))
})
