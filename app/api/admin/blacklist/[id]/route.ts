import { NextRequest, NextResponse } from 'next/server'
import pool from '@/lib/db'
import { requireAdmin } from '@/lib/admin-auth'
import { invalidateIpBlacklistCache } from '@/lib/ip-blacklist-cache'

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const admin = await requireAdmin(request)
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { id } = await params
  await pool.query(`DELETE FROM ip_blacklist WHERE id = $1`, [id])
  // Without this, an unbanned IP would still see landl for up to 30s.
  invalidateIpBlacklistCache()
  return NextResponse.json({ success: true })
}
