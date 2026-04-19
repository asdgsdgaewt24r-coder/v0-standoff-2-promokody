import { NextResponse } from 'next/server'
import pool from '@/lib/db'

// Public endpoint: returns all active categories with their active
// codes nested. Single round-trip to the DB (one JOIN) so the landing
// renders with one fetch.
//
// Shape returned:
//   [{ id, name, slug, icon, codes: [{ id, service_name, code, ... }] }, ...]
//
// Ordering: categories by sort_order, codes within each by sort_order.
// Inactive rows (is_active=false) are filtered out at the DB level so
// the payload stays minimal.
export const dynamic = 'force-dynamic'
export const revalidate = 0

export async function GET() {
  try {
    const { rows } = await pool.query(
      `SELECT
         c.id          AS category_id,
         c.name        AS category_name,
         c.slug        AS category_slug,
         c.icon        AS category_icon,
         c.sort_order  AS category_sort,
         p.id,
         p.service_name,
         p.service_description,
         p.code,
         p.discount,
         p.partner_url,
         p.expires_at,
         p.sort_order
       FROM promo_categories c
       LEFT JOIN promo_codes p
         ON p.category_id = c.id
         AND p.is_active = TRUE
       WHERE c.is_active = TRUE
       ORDER BY c.sort_order ASC, c.id ASC, p.sort_order ASC, p.id ASC`
    )

    // Group the flat join result back into a nested shape. Using a Map
    // preserves insertion order (which matches the SQL sort) so we don't
    // have to re-sort categories after grouping.
    const grouped = new Map<
      number,
      {
        id: number
        name: string
        slug: string
        icon: string | null
        codes: Array<{
          id: number
          service_name: string
          service_description: string | null
          code: string | null
          discount: string | null
          partner_url: string | null
          expires_at: string | null
        }>
      }
    >()

    for (const row of rows) {
      if (!grouped.has(row.category_id)) {
        grouped.set(row.category_id, {
          id: row.category_id,
          name: row.category_name,
          slug: row.category_slug,
          icon: row.category_icon,
          codes: [],
        })
      }
      // LEFT JOIN yields a row with NULL p.id for empty categories.
      // Skip those — the category is still included (above), just empty.
      if (row.id != null) {
        grouped.get(row.category_id)!.codes.push({
          id: row.id,
          service_name: row.service_name,
          service_description: row.service_description,
          code: row.code,
          discount: row.discount,
          partner_url: row.partner_url,
          expires_at: row.expires_at,
        })
      }
    }

    return NextResponse.json(Array.from(grouped.values()))
  } catch (err) {
    console.error('[api/promo-codes] GET error:', err)
    return NextResponse.json({ error: 'Ошибка сервера' }, { status: 500 })
  }
}
