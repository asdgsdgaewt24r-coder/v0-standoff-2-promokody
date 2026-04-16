import { redirect, notFound } from 'next/navigation'
import pool from '@/lib/db'

interface Props {
  params: Promise<{ code: string }>
}

export default async function GoPage({ params }: Props) {
  const { code } = await params

  const { rows } = await pool.query(
    `SELECT id, target_url, clicks FROM short_links WHERE code = $1`,
    [code]
  )
  const link = rows[0]

  if (!link) {
    notFound()
  }

  // Increment click counter — fire and forget
  pool.query(`UPDATE short_links SET clicks = clicks + 1 WHERE id = $1`, [link.id])

  const target = link.target_url.startsWith('http')
    ? link.target_url
    : `https://${link.target_url}`

  redirect(target)
}
