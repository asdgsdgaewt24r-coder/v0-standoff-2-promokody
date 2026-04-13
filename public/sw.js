self.addEventListener('push', (event) => {
  if (!event.data) return

  try {
    const data = event.data.json()

    // Build actions: use provided or default
    const actions = Array.isArray(data.actions) && data.actions.length > 0
      ? data.actions.slice(0, 2).map((a) => ({ action: a.action || '/', title: a.title || 'Открыть' }))
      : [{ action: data.url || '/', title: 'Открыть' }]

    const options = {
      body: data.body,
      icon: '/icon-192.png',
      badge: '/badge-72.png',
      image: data.image || undefined,
      tag: data.tag || `standoff2-${Date.now()}`,
      requireInteraction: false,
      data: { url: data.url || '/', actions: data.actions },
      actions,
    }

    event.waitUntil(
      self.registration.showNotification(data.title, options)
    )
  } catch {
    // silent
  }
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

  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((windowClients) => {
      // Try to find existing tab with our origin and navigate it
      for (const client of windowClients) {
        if (client.url.startsWith(self.location.origin) && 'navigate' in client) {
          return client.navigate(urlToOpen).then(() => client.focus())
        }
      }
      // No existing tab — open new window
      return clients.openWindow(urlToOpen)
    })
  )
})

self.addEventListener('notificationclose', () => {})
