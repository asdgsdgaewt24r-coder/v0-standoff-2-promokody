import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import webpush from 'web-push'

const vapidPublicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY!
const vapidPrivateKey = process.env.VAPID_PRIVATE_KEY!
const vapidEmail = process.env.VAPID_EMAIL || 'mailto:admin@example.com'

if (vapidPublicKey && vapidPrivateKey) {
  webpush.setVapidDetails(vapidEmail, vapidPublicKey, vapidPrivateKey)
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { title, body: msgBody, image_url, action_url, btn1_label, btn1_url, btn2_label, btn2_url } = body

    if (!title || !msgBody) {
      return NextResponse.json({ error: 'title and body are required' }, { status: 400 })
    }

    const supabase = await createClient()

    // Fetch all active subscriptions — read the flat columns (no 'subscription' JSON column)
    const { data: subs, error: subsError } = await supabase
      .from('push_subscriptions')
      .select('id, endpoint, p256dh, auth')

    if (subsError) {
      return NextResponse.json({ error: subsError.message }, { status: 500 })
    }

    if (!subs || subs.length === 0) {
      return NextResponse.json({ sent: 0, total: 0, message: 'No subscribers' })
    }

    // Build actions array
    const actions: { action: string; title: string }[] = []
    if (btn1_label) actions.push({ action: btn1_url || action_url || '/', title: btn1_label })
    if (btn2_label) actions.push({ action: btn2_url || '/', title: btn2_label })

    const payload = JSON.stringify({
      title,
      body: msgBody,
      image: image_url || undefined,
      url: action_url || '/',
      actions: actions.length > 0 ? actions : [{ action: action_url || '/', title: 'Открыть' }],
      tag: `push-${Date.now()}`,
    })

    let sent = 0
    const expired: string[] = []

    await Promise.allSettled(
      subs.map(async (row) => {
        try {
          // Reconstruct the PushSubscription object from flat columns
          const sub = {
            endpoint: row.endpoint,
            keys: { p256dh: row.p256dh, auth: row.auth },
          }
          await webpush.sendNotification(sub, payload)
          sent++
        } catch (err: unknown) {
          const e = err as { statusCode?: number }
          if (e.statusCode === 410 || e.statusCode === 404) {
            expired.push(row.id)
          }
        }
      })
    )

    // Remove expired subscriptions
    if (expired.length > 0) {
      await supabase.from('push_subscriptions').delete().in('id', expired)
    }

    // Log to push_notifications history
    await supabase.from('push_notifications').insert({
      title,
      body: msgBody,
      image_url: image_url || null,
      action_url: action_url || null,
      btn1_label: btn1_label || null,
      btn1_url: btn1_url || null,
      btn2_label: btn2_label || null,
      btn2_url: btn2_url || null,
      recipient_count: sent,
      sent_at: new Date().toISOString(),
      status: 'sent',
    })

    return NextResponse.json({ sent, total: subs.length, expired: expired.length })
  } catch (err) {
    console.error('[v0] Push send error:', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
