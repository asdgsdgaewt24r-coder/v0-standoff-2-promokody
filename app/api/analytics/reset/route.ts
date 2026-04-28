import { NextRequest, NextResponse } from 'next/server'
import pool from '@/lib/db'
import { requireAdmin } from '@/lib/admin-auth'

export const dynamic = 'force-dynamic'
export const revalidate = 0

// POST /api/analytics/reset — admin only.
// Wipes the entire analytics event stream. Without auth any internet
// rando could curl this endpoint and erase every visit/click record.
export async function POST(request: NextRequest) {
  const admin = await requireAdmin(request)
  if (!admin) {
    return NextResponse.json(
      { error: 'Unauthorized — войдите в админку заново' },
      { status: 401 }
    )
  }

  try {
    // Сначала пробуем TRUNCATE (быстрее и сбрасывает sequence).
    // Если у пользователя БД нет прав на TRUNCATE — падаем на DELETE.
    let deletedCount = 0
    try {
      await pool.query(`TRUNCATE TABLE analytics RESTART IDENTITY`)
    } catch (truncateErr) {
      console.warn('[analytics/reset] TRUNCATE failed, fallback to DELETE:', truncateErr)
      const r = await pool.query(`DELETE FROM analytics`)
      deletedCount = r.rowCount || 0
    }

    // Контрольное чтение: убеждаемся что таблица пуста
    const { rows } = await pool.query(`SELECT COUNT(*)::int AS c FROM analytics`)
    const remaining = rows[0]?.c ?? 0

    return NextResponse.json({
      success: true,
      deleted: deletedCount,
      remaining,
    })
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'unknown'
    console.error('[analytics/reset] failed:', msg)
    return NextResponse.json(
      { error: `Не удалось очистить аналитику: ${msg}` },
      { status: 500 }
    )
  }
}
