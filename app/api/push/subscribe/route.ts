import { createClient } from '@/lib/supabase/server'
import { NextRequest } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    // Client sends { subscription: PushSubscription }
    const body = await request.json()
    console.log('[v0] push subscribe body:', JSON.stringify(body).slice(0, 200))
    const subscription = body.subscription ?? body
    console.log('[v0] subscription endpoint:', subscription?.endpoint?.slice(0, 60))
    console.log('[v0] subscription keys:', !!subscription?.keys?.p256dh, !!subscription?.keys?.auth)

    if (!subscription?.endpoint || !subscription?.keys?.p256dh || !subscription?.keys?.auth) {
      return Response.json({ error: 'Missing subscription fields', received: { endpoint: !!subscription?.endpoint, p256dh: !!subscription?.keys?.p256dh, auth: !!subscription?.keys?.auth } }, { status: 400 })
    }

    const supabase = await createClient()

    const { error } = await supabase.from('push_subscriptions').upsert(
      {
        endpoint: subscription.endpoint,
        p256dh: subscription.keys.p256dh,
        auth: subscription.keys.auth,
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
