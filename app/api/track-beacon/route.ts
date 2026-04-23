import { NextRequest, NextResponse } from 'next/server'
import pool from '@/lib/db'

// navigator.sendBeacon only supports POST. This endpoint is an
// alias for the PATCH /api/track behaviour update, invoked from the
// `pagehide` handler where a regular fetch would be aborted by the
// browser before it completes.
export async function POST(req: NextRequest) {
  try {
    // sendBeacon with a Blob of type application/json — some engines
    // rewrite the Content-Type to text/plain, which breaks req.json().
    // We must read the raw text ONCE and then parse manually; calling
    // req.text() after a failed req.json() throws "body already used"
    // on most runtimes (Node 18+, edge).
    let body: Record<string, unknown> = {}
    try {
      const raw = await req.text()
      if (raw) body = JSON.parse(raw)
    } catch {
      body = {}
    }

    if (!body.id) return NextResponse.json({ error: 'id required' }, { status: 400 })

    const behaviourLabels: string[] = []
    let bonus = 0
    const timeOnPage = typeof body.time_on_page_ms === 'number' ? body.time_on_page_ms : null
    const mouseMoves = typeof body.mouse_moves === 'number' ? body.mouse_moves : null
    const scrollDepth = typeof body.scroll_depth === 'number' ? body.scroll_depth : null

    if (mouseMoves === 0 && (timeOnPage ?? 0) > 2500) {
      behaviourLabels.push('no-mouse')
      bonus += 25
    }
    if (timeOnPage !== null && timeOnPage > 0 && timeOnPage < 800) {
      behaviourLabels.push('insta-bounce')
      bonus += 25
    }

    await pool.query(
      `UPDATE visitor_logs
       SET time_on_page_ms = COALESCE($2, time_on_page_ms),
           mouse_moves     = COALESCE($3, mouse_moves),
           scroll_depth    = COALESCE($4, scroll_depth),
           labels          = (
             SELECT ARRAY(SELECT DISTINCT e FROM unnest(labels || $5::text[]) AS e)
           ),
           risk_score      = LEAST(risk_score + $6, 100),
           updated_at      = NOW()
       WHERE id = $1`,
      [body.id, timeOnPage, mouseMoves, scrollDepth, behaviourLabels, bonus]
    )

    return NextResponse.json({ ok: true })
  } catch (err) {
    console.error('[track-beacon]', err)
    return NextResponse.json({ error: 'beacon failed' }, { status: 500 })
  }
}
