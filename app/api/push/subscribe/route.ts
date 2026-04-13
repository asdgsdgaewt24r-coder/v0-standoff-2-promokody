import { createClient } from '@/lib/supabase/server'
import { NextRequest } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    // Client sends { subscription: PushSubscription }
    const body = await request.json()
    const subscription = body.subscription ?? body

    if (!subscription?.endpoint) {
      return Response.json({ error: 'Missing subscription endpoint' }, { status: 400 })
    }

    const supabase = await createClient()

    // Store the whole subscription object + flat fields for web-push
    const { error } = await supabase.from('push_subscriptions').upsert(
      {
        endpoint: subscription.endpoint,
        p256dh: subscription.keys?.p256dh ?? null,
        auth: subscription.keys?.auth ?? null,
        subscription: subscription,
      },
      { onConflict: 'endpoint' }
    )

    if (error) {
      return Response.json({ error: error.message }, { status: 500 })
    }

    return Response.json({ success: true })
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}
