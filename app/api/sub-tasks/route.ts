import { NextRequest, NextResponse } from 'next/server'
import pool from '@/lib/db'
import { requireAdmin } from '@/lib/admin-auth'

// GET /api/sub-tasks — PUBLIC. Visitors read the task list to render /sub.
export async function GET() {
  try {
    const { rows } = await pool.query(`SELECT * FROM sub_tasks ORDER BY position ASC`)
    return NextResponse.json(rows, {
      headers: {
        // Cache for 10s on CDN, allow stale-while-revalidate for 30s
        'Cache-Control': 'public, s-maxage=10, stale-while-revalidate=30',
      },
    })
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// POST /api/sub-tasks — admin only.
// Without auth anyone could insert tasks pointing button_url at malicious
// sites — instant phishing on our domain.
export async function POST(request: NextRequest) {
  const admin = await requireAdmin(request)
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    const body = await request.json()
    const { rows } = await pool.query(
      `INSERT INTO sub_tasks
        (title, description, image_url, image_position, image_scale, image_fit,
         button_text, button_url, button_color, badge_text, is_active,
         timer_enabled, timer_seconds, is_push_task, is_verify_task, position)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,
               (SELECT COALESCE(MAX(position),0)+1 FROM sub_tasks))
       RETURNING *`,
      [
        body.title,
        body.description,
        body.image_url,
        body.image_position || 'center',
        body.image_scale ?? 100,
        body.image_fit || 'cover',
        body.button_text,
        body.button_url,
        body.button_color,
        body.badge_text,
        body.is_active,
        body.timer_enabled,
        body.timer_seconds,
        body.is_push_task,
        body.is_verify_task,
      ]
    )
    return NextResponse.json(rows[0])
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
