import { NextResponse } from 'next/server'
import webpush from 'web-push'
import { createClient } from '@/lib/supabase/server'

export const runtime = 'nodejs'

const vapidPublicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY || ''
const vapidPrivateKey = process.env.VAPID_PRIVATE_KEY || ''

if (vapidPrivateKey) {
  webpush.setVapidDetails('mailto:support@so2golda.info', vapidPublicKey, vapidPrivateKey)
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { title, message, body: bodyText, image_url, url, action_url, btn1_label, btn1_url, btn2_label, btn2_url } = body
    const text = message || bodyText
    const targetUrl = url || action_url || null

    // Build notification action buttons
    const actions: { action: string; title: string; url: string }[] = []
    if (btn1_label && btn1_url) actions.push({ action: 'btn1', title: btn1_label, url: btn1_url })
    if (btn2_label && btn2_url) actions.push({ action: 'btn2', title: btn2_label, url: btn2_url })

    if (!title || !text) {
      return NextResponse.json({ error: 'Missing title or message' }, { status: 400 })
    }

    const supabase = await createClient()

    const { data: subscriptions, error: fetchError } = await supabase
      .from('push_subscriptions')
      .select('*')

    if (fetchError) {
      return NextResponse.json({ error: fetchError.message }, { status: 500 })
    }

    if (!subscriptions || subscriptions.length === 0) {
      return NextResponse.json({ sent: 0, failed: 0 })
    }

    let sent = 0
    let failed = 0

    for (const sub of subscriptions) {
      try {
        const subscription = {
          endpoint: sub.endpoint,
          keys: {
            auth: sub.auth,
            p256dh: sub.p256dh,
          },
        }

        await webpush.sendNotification(
          subscription,
          JSON.stringify({
            title,
            body: text,
            icon: '/icon-dark-32x32.png',
            image: image_url || undefined,
            actions,
            data: { url: targetUrl || '/', actions },
          })
        )

        sent++
      } catch {
        failed++
      }
    }

    // Save to history
    await supabase.from('push_notifications').insert([{
      title,
      body: text,
      image_url: image_url || null,
      action_url: targetUrl || null,
      btn1_label: btn1_label || null,
      btn1_url: btn1_url || null,
      btn2_label: btn2_label || null,
      btn2_url: btn2_url || null,
      recipient_count: sent,
      status: failed > 0 && sent === 0 ? 'failed' : 'sent',
    }])

    return NextResponse.json({ sent, failed, total: subscriptions.length })
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
