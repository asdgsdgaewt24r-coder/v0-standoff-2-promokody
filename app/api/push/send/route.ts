import { NextResponse } from 'next/server'
import webpush from 'web-push'
import pool from '@/lib/db'

export const runtime = 'nodejs'

const vapidPublicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY || ''
const vapidPrivateKey = process.env.VAPID_PRIVATE_KEY || ''

if (vapidPrivateKey) {
  webpush.setVapidDetails('mailto:support@ghrso2sa.org', vapidPublicKey, vapidPrivateKey)
}

export async function POST(request: Request) {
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

    for (const sub of subscriptions) {
      try {
        await webpush.sendNotification(
          { endpoint: sub.endpoint, keys: { auth: sub.auth, p256dh: sub.p256dh } },
          JSON.stringify({
            title,
            body: text,
            icon: '/icon-dark-32x32.png',
            image: image_url || undefined,
            actions,
            data: { url: targetUrl, actions },
          })
        )
        sent++
      } catch {
        failed++
      }
    }

    // Save to history
    await pool.query(
      `INSERT INTO push_notifications
        (title, body, image_url, action_url, btn1_label, btn1_url, btn2_label, btn2_url, recipient_count, status)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)`,
      [
        title,
        text,
        image_url || null,
        targetUrl,
        btn1_label || null,
        btn1_url || null,
        btn2_label || null,
        btn2_url || null,
        sent,
        failed > 0 && sent === 0 ? 'failed' : 'sent',
      ]
    )

    return NextResponse.json({ sent, failed, total: subscriptions.length })
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
