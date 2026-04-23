import { NextRequest, NextResponse } from 'next/server'
import pool from '@/lib/db'
import { requireAdmin } from '@/lib/admin-auth'

// Editable columns. Anything outside is dropped so a rogue PATCH body
// can't rewrite id or created_at.
const ALLOWED_FIELDS = new Set(['username', 'avatar', 'text', 'rating', 'is_visible'])

// PATCH /api/reviews/[id] — admin only.
export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const admin = await requireAdmin(request)
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    const { id } = await params
    const body = await request.json()
    const keys = Object.keys(body).filter((k) => ALLOWED_FIELDS.has(k))
    if (keys.length === 0) {
      return NextResponse.json({ error: 'No valid fields' }, { status: 400 })
    }
    const fields = keys.map((k, i) => `${k} = $${i + 1}`).join(', ')
    const values = [...keys.map((k) => body[k]), id]
    await pool.query(`UPDATE reviews SET ${fields} WHERE id = $${values.length}`, values)
    return NextResponse.json({ success: true })
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// DELETE /api/reviews/[id] — admin only.
export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const admin = await requireAdmin(request)
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    const { id } = await params
    await pool.query(`DELETE FROM reviews WHERE id = $1`, [id])
    return NextResponse.json({ success: true })
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
