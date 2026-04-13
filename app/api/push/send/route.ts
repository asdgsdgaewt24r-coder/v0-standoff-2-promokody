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
    const { title, message, url } = body

    if (!title || !message) {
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
            body: message,
            icon: '/icon-dark-32x32.png',
            url: url || '/',
            actions: [],
            data: { url: url || '/' },
          })
        )

        sent++

        await supabase
          .from('notification_delivery')
          .insert([
            {
              push_subscription_id: sub.id,
              title,
              message,
              status: 'sent',
            },
          ])
      } catch {
        failed++
        await supabase
          .from('notification_delivery')
          .insert([
            {
              push_subscription_id: sub.id,
              title,
              message,
              status: 'failed',
            },
          ])
      }
    }

    return NextResponse.json({ sent, failed })
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
