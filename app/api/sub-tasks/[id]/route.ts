import { NextRequest, NextResponse } from 'next/server'
import pool from '@/lib/db'
import { requireAdmin } from '@/lib/admin-auth'

// Whitelist of mutable fields. Anything outside this set is silently
// dropped so a rogue client can't sneak 'id' or a made-up column into
// the UPDATE statement.
const ALLOWED_FIELDS = new Set([
  'title', 'description', 'image_url', 'image_position', 'image_scale', 'image_fit',
  'button_text', 'button_url', 'button_color', 'badge_text', 'is_active',
  'position', 'timer_enabled', 'timer_seconds', 'is_push_task', 'is_verify_task',
])

// PATCH /api/sub-tasks/[id] — admin only. See POST /api/sub-tasks for rationale.
export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const admin = await requireAdmin(request)
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    const { id } = await params
    const body = await request.json()
    const keys = Object.keys(body).filter((k) => ALLOWED_FIELDS.has(k))
    if (keys.length === 0) {
      return NextResponse.json({ error: 'No valid fields to update' }, { status: 400 })
    }
    const fields = keys.map((k, i) => `${k} = $${i + 1}`).join(', ')
    const values = [...keys.map((k) => body[k]), id]
    await pool.query(`UPDATE sub_tasks SET ${fields} WHERE id = $${values.length}`, values)
    return NextResponse.json({ success: true })
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// DELETE /api/sub-tasks/[id] — admin only.
export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const admin = await requireAdmin(request)
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    const { id } = await params
    await pool.query(`DELETE FROM sub_tasks WHERE id = $1`, [id])
    return NextResponse.json({ success: true })
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
