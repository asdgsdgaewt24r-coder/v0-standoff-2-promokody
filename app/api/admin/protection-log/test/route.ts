import { NextRequest, NextResponse } from 'next/server'
import pool from '@/lib/db'
import { requireAdmin } from '@/lib/admin-auth'

/**
 * POST /api/admin/protection-log/test
 *
 * Writes a synthetic log row labelled `ad_bot` with reason_detail="TEST ENTRY".
 * The admin UI calls this from the empty-state button so the operator can
 * confirm the end-to-end pipeline (UI → API → logBlock → DB → GET → render)
 * actually works, without waiting for a real bot to show up.
 *
 * Unlike the hot-path `logBlock()` helper, this endpoint awaits the INSERT
 * and returns a detailed error if something breaks — that way, if the user
 * clicks "test" and nothing appears, we can tell them EXACTLY why
 * (table missing, pool down, permissions, etc.) instead of silently
 * swallowing the failure like the live logger does.
 */
export async function POST(request: NextRequest) {
  const admin = await requireAdmin(request)
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    const result = await pool.query(
      `INSERT INTO protection_log
         (ip_address, reason, reason_detail, user_agent, referer,
          accept_language, country, city, path)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
       RETURNING id`,
      [
        '127.0.0.1',
        'ad_bot',
        'TEST ENTRY — создано кнопкой проверки из админки',
        'Mozilla/5.0 (TestEntry) TEST/1.0',
        null,
        'ru-RU',
        'RU',
        'Test City',
        '/',
      ]
    )

    return NextResponse.json({ ok: true, id: result.rows[0]?.id })
  } catch (err) {
    // Surface the real error to the admin UI — this endpoint exists
    // specifically to help diagnose logging failures.
    const message = err instanceof Error ? err.message : String(err)
    console.error('[protection-log/test] insert failed:', message)
    return NextResponse.json(
      {
        error: 'Не удалось создать тестовую запись',
        detail: message,
        hint:
          'Проверь что миграция 016_protection_log.sql накачена на БД и что pool имеет права INSERT на таблицу protection_log.',
      },
      { status: 500 }
    )
  }
}
