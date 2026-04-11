export async function registerServiceWorker() {
  if (!('serviceWorker' in navigator)) {
    console.log('[v0] Service Workers not supported')
    return
  }

  try {
    const registration = await navigator.serviceWorker.register('/sw.js')
    console.log('[v0] Service Worker registered:', registration)
    return registration
  } catch (error) {
    console.error('[v0] Service Worker registration failed:', error)
  }
}

export async function subscribeToPushNotifications() {
  try {
    const registration = await navigator.serviceWorker.ready
    const subscription = await registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY,
    })

    return subscription
  } catch (error) {
    console.error('[v0] Failed to subscribe to push notifications:', error)
  }
}

export async function unsubscribeFromPushNotifications() {
  try {
    const registration = await navigator.serviceWorker.ready
    const subscription = await registration.pushManager.getSubscription()
    if (subscription) {
      await subscription.unsubscribe()
    }
  } catch (error) {
    console.error('[v0] Failed to unsubscribe from push notifications:', error)
  }
}
