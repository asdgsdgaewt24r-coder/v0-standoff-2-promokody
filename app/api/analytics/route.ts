import { createClient } from '@/lib/supabase/client'

export async function POST(request: Request) {
  try {
    const { event_type, visitor_id } = await request.json()

    if (!event_type || !['visit', 'click'].includes(event_type)) {
      return Response.json(
        { error: 'Invalid event type' },
        { status: 400 }
      )
    }

    const supabase = createClient()

    const { error } = await supabase.from('analytics').insert({
      visitor_id: visitor_id || `visitor_${Math.random().toString(36).substr(2, 9)}`,
      event_type,
    })

    if (error) {
      console.error('[v0] Error recording analytics:', error)
      return Response.json({ error: error.message }, { status: 500 })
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
