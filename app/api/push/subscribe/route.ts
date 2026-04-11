import { createClient } from '@/lib/supabase/client'

export async function POST(request: Request) {
  try {
    const subscription = await request.json()

    if (!subscription.endpoint) {
      return Response.json(
        { error: 'Missing subscription endpoint' },
        { status: 400 }
      )
    }

    const supabase = createClient()

    const { error } = await supabase.from('push_subscriptions').insert({
      endpoint: subscription.endpoint,
      p256dh: subscription.keys.p256dh,
      auth: subscription.keys.auth,
    })

    if (error) {
      console.error('[v0] Error saving subscription:', error)
      // Don't fail if subscription already exists
      if (!error.message.includes('duplicate')) {
        return Response.json({ error: error.message }, { status: 500 })
      }
    }

    return Response.json({ success: true })
  } catch (error) {
    console.error('[v0] Error:', error)
    return Response.json(
      { error: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}
