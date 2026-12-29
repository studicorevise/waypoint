// Waypoint push notifications, imported into the generated service worker.
self.addEventListener('push', event => {
  let message
  try { message = event.data.json() } catch { return }
  if (!message || typeof message.title !== 'string') return
  const tag = typeof message.tag === 'string' && message.tag ? message.tag : message.id
  event.waitUntil(self.registration.showNotification(message.body ? message.title : 'Waypoint', {
    body: message.body || message.title,
    tag,
    renotify: true,
    requireInteraction: /alarm/i.test(message.body || ''),
    icon: new URL('icon-192.png', self.registration.scope).href,
    badge: new URL('icon-192.png', self.registration.scope).href,
    data: { url: typeof message.url === 'string' ? message.url : '' },
  }))
})

self.addEventListener('notificationclick', event => {
  event.notification.close()
  const data = event.notification.data || {}
  const target = new URL(self.registration.scope)
  // Older in-app notifications carry a finance reminder id instead of a url.
  if (data.reminder) target.hash = 'finance?reminder=' + encodeURIComponent(data.reminder)
  else if (typeof data.url === 'string' && data.url.startsWith('#')) target.hash = data.url.slice(1)
  event.waitUntil((async () => {
    const windows = await self.clients.matchAll({ type: 'window', includeUncontrolled: true })
    const existing = windows.find(client => client.url.startsWith(self.registration.scope))
    if (existing) {
      await existing.focus()
      if (target.hash) await existing.navigate(target.href).catch(() => undefined)
    } else await self.clients.openWindow(target.href)
  })())
})
