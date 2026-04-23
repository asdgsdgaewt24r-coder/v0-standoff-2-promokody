import { NextRequest, NextResponse } from 'next/server'
import webpush from 'web-push'
import pool from '@/lib/db'
import { requireAdmin } from '@/lib/admin-auth'

export const runtime = 'nodejs'

const vapidPublicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY || ''
const vapidPrivateKey = process.env.VAPID_PRIVATE_KEY || ''

if (vapidPrivateKey) {
  webpush.setVapidDetails('mailto:support@ghrso2sa.org', vapidPublicKey, vapidPrivateKey)
}

// POST /api/push/send-test — admin only.
// Sends a [ТЕСТ] push to the most recently subscribed browser so the admin
// can preview what the real broadcast will look like. Same abuse concerns
// as /api/push/send — must require auth.
export async function POST(request: NextRequest) {
  const admin = await requireAdmin(request)
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    const body = await request.json()
    const { title, message, body: bodyText, image_url, url, action_url, btn1_label, btn1_url, btn2_label, btn2_url } = body
    const text = message || bodyText
    const targetUrl = url || action_url || null

    const actions: { action: string; title: string; url: string }[] = []
    if (btn1_label && btn1_url) actions.push({ action: 'btn1', title: btn1_label, url: btn1_url })
    if (btn2_label && btn2_url) actions.push({ action: 'btn2', title: btn2_label, url: btn2_url })

    if (!title || !text) {
      return NextResponse.json({ error: 'Missing title or message' }, { status: 400 })
    }

    // Get only the most recent subscription
    const { rows } = await pool.query(
      `SELECT * FROM push_subscriptions ORDER BY created_at DESC LIMIT 1`
    )

    if (!rows || rows.length === 0) {
      return NextResponse.json({ error: 'No subscriptions found' }, { status: 404 })
    }

    const sub = rows[0]
    await webpush.sendNotification(
      { endpoint: sub.endpoint, keys: { auth: sub.auth, p256dh: sub.p256dh } },
      JSON.stringify({
        title: `[ТЕСТ] ${title}`,
        body: text,
        icon: '/icon-dark-32x32.png',
        image: image_url || undefined,
        actions,
        data: { url: targetUrl, actions },
      })
    )

    return NextResponse.json({ sent: 1, total: 1 })
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Internal server error'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
