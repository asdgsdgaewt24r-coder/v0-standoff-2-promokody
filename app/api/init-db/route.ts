import { createAdminClient } from '@/lib/supabase/admin'

export async function GET(request: Request) {
  try {
    const supabase = createAdminClient()

    // Create site_settings table
    const { error: error1 } = await supabase.from('site_settings').select('*').limit(1)
    if (error1?.code === 'PGRST116') {
      const { error } = await supabase.rpc('create_site_settings_table', {})
      if (error && !error.message.includes('does not exist')) {
        console.error('[v0] Error creating site_settings:', error)
      }
    }

    return Response.json({ success: true })
  } catch (error) {
    console.error('[v0] Init error:', error)
    return Response.json({ error: error instanceof Error ? error.message : 'Unknown error' }, { status: 500 })
  }
}
