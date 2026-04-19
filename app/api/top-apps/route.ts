import { NextResponse } from 'next/server'
import pool from '@/lib/db'

// Public read-only endpoint used by /gamelend1 and the main landing when
// active_landing === 'gamelend1'. Returns only active entries in curated
// order. Short cache header so the landing stays snappy without hammering
// the DB when ads drive concurrent visitors.
export async function GET() {
  try {
    const { rows } = await pool.query(
      `SELECT id, name, category, description, rating, downloads,
              icon_url, google_play_url, app_store_url,
              platforms, sort_order
       FROM top_apps
       WHERE is_active = TRUE
       ORDER BY sort_order ASC, id ASC`,
    )
    return NextResponse.json(rows, {
      headers: { 'Cache-Control': 'public, max-age=60, stale-while-revalidate=300' },
    })
  } catch (err) {
    console.error('[top-apps] GET failed:', err)
    return NextResponse.json([], { status: 200 })
  }
}
