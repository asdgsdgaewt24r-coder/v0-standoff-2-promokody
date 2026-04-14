import { redirect, notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'

interface Props {
  params: Promise<{ code: string }>
}

export default async function GoPage({ params }: Props) {
  const { code } = await params
  const supabase = await createClient()

  const { data: link } = await supabase
    .from('short_links')
    .select('id, target_url, clicks')
    .eq('code', code)
    .maybeSingle()

  if (!link) {
    notFound()
  }

  // Increment click counter — fire and forget, don't block redirect
  supabase
    .from('short_links')
    .update({ clicks: link.clicks + 1 })
    .eq('id', link.id)
    .then(() => {})

  // Ensure absolute URL and redirect — must NOT be inside try/catch
  const target = link.target_url.startsWith('http')
    ? link.target_url
    : `https://${link.target_url}`

  redirect(target)
}
