import { NextRequest, NextResponse } from 'next/server'
import pool from '@/lib/db'
import { requireAdmin } from '@/lib/admin-auth'

// Bulk admin actions on the visitor log. Kept in a single endpoint so
// the UI can ship the same selected-row array to every action.
//
// POST body:
//   { action: 'mark_blocked' | 'unmark_blocked' | 'delete' | 'add_label' | 'note',
//     ids?: string[]      // target log rows
//     ips?: string[]      // or target every row with these IPs
//     label?: string      // for add_label
//     note?: string       // for note
//   }
export async function POST(req: NextRequest) {
  const admin = await requireAdmin(req)
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await req.json().catch(() => ({}))
  const ids: string[] = Array.isArray(body.ids) ? body.ids : []
  const ips: string[] = Array.isArray(body.ips) ? body.ips : []
  if (ids.length === 0 && ips.length === 0) {
    return NextResponse.json({ error: 'ids or ips required' }, { status: 400 })
  }

  // Build a reusable `WHERE id = ANY($1) OR ip = ANY($2)` clause with
  // the appropriate params — empty arrays are fine in PG.
  const where = `(id = ANY($1::uuid[]) OR ip = ANY($2::text[]))`
  const params: unknown[] = [ids, ips]

  switch (body.action) {
    case 'mark_blocked':
      await pool.query(`UPDATE visitor_logs SET is_blocked = TRUE, updated_at = NOW() WHERE ${where}`, params)
      break
    case 'unmark_blocked':
      await pool.query(`UPDATE visitor_logs SET is_blocked = FALSE, updated_at = NOW() WHERE ${where}`, params)
      break
    case 'delete':
      await pool.query(`DELETE FROM visitor_logs WHERE ${where}`, params)
      break
    case 'add_label': {
      const label = String(body.label || '').trim()
      if (!label) return NextResponse.json({ error: 'label required' }, { status: 400 })
      await pool.query(
        `UPDATE visitor_logs
         SET labels = (SELECT ARRAY(SELECT DISTINCT e FROM unnest(labels || $3::text[]) AS e)),
             updated_at = NOW()
         WHERE ${where}`,
        [...params, [label]]
      )
      break
    }
    case 'note':
      await pool.query(
        `UPDATE visitor_logs SET notes = $3, updated_at = NOW() WHERE ${where}`,
        [...params, String(body.note || '')]
      )
      break
    default:
      return NextResponse.json({ error: 'unknown action' }, { status: 400 })
  }

  return NextResponse.json({ ok: true })
}
