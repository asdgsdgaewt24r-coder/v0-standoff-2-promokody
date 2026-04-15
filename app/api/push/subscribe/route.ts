import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export const runtime = 'nodejs'

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const subscription = body

    if (!subscription.endpoint) {
      return NextResponse.json({ error: 'Missing subscription' }, { status: 400 })
    }

    const supabase = await createClient()

    // Delete any old subscriptions with the same p256dh key (same browser, different domain/endpoint)
    await supabase
      .from('push_subscriptions')
      .delete()
      .eq('p256dh', subscription.keys.p256dh)
      .neq('endpoint', subscription.endpoint)

    // Upsert by endpoint to prevent duplicates
    const { error } = await supabase
      .from('push_subscriptions')
      .upsert(
        {
          endpoint: subscription.endpoint,
          auth: subscription.keys.auth,
          p256dh: subscription.keys.p256dh,
        },
        { onConflict: 'endpoint', ignoreDuplicates: false }
      )

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
