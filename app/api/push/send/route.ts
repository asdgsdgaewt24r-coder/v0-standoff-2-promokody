import { NextRequest, NextResponse } from 'next/server'
import webpush from 'web-push'
import pool from '@/lib/db'
import { requireAdmin } from '@/lib/admin-auth'

export const runtime = 'nodejs'

const vapidPublicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY || ''
const vapidPrivateKey = process.env.VAPID_PRIVATE_KEY || ''

if (vapidPrivateKey) {
  webpush.setVapidDetails(
    process.env.VAPID_EMAIL || 'mailto:admin@lioe.ru',
    vapidPublicKey,
    vapidPrivateKey
  )
}

// POST /api/push/send — admin only.
// Blasts a push notification to every active subscription. Without auth
// anyone could send spam (or phishing) to the entire subscriber base
// using our VAPID key — a catastrophic abuse vector.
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

    const { rows: subscriptions } = await pool.query(`SELECT * FROM push_subscriptions`)

    if (!subscriptions || subscriptions.length === 0) {
      return NextResponse.json({ sent: 0, failed: 0 })
    }

    let sent = 0
    let failed = 0
    const expiredEndpoints: string[] = []

    const payload = JSON.stringify({
      title,
      body: text,
      icon: '/icon-dark-32x32.png',
      image: image_url || undefined,
      actions,
      data: { url: targetUrl, actions },
    })

    // Send in parallel batches of 50 to avoid overwhelming the server
    const BATCH_SIZE = 50
    for (let i = 0; i < subscriptions.length; i += BATCH_SIZE) {
      const batch = subscriptions.slice(i, i + BATCH_SIZE)
      const results = await Promise.allSettled(
        batch.map((sub) =>
          webpush.sendNotification(
            { endpoint: sub.endpoint, keys: { auth: sub.auth, p256dh: sub.p256dh } },
            payload
          )
        )
      )
      results.forEach((res, idx) => {
        if (res.status === 'fulfilled') {
          sent++
        } else {
          failed++
          // Collect dead subscriptions for cleanup (410 Gone, 404 Not Found)
          const err = res.reason as { statusCode?: number }
          if (err?.statusCode === 410 || err?.statusCode === 404) {
            expiredEndpoints.push(batch[idx].endpoint)
          }
        }
      })
    }

    // Clean up dead subscriptions in background (don't block response)
    if (expiredEndpoints.length > 0) {
      pool.query(`DELETE FROM push_subscriptions WHERE endpoint = ANY($1)`, [expiredEndpoints])
        .catch((e) => console.error('[push] cleanup failed:', e))
    }

    // Save to history
    await pool.query(
      `INSERT INTO push_notifications
        (title, body, image_url, action_url, btn1_label, btn2_label, recipient_count, status)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8)`,
      [
        title,
        text,
        image_url || null,
        targetUrl,
        btn1_label || null,
        btn2_label || null,
        sent,
        failed > 0 && sent === 0 ? 'failed' : 'sent',
      ]
    )

    return NextResponse.json({ sent, failed, total: subscriptions.length })
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
