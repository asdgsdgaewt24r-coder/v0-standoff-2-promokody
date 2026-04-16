import { NextResponse } from 'next/server'
import pool from '@/lib/db'

export const runtime = 'nodejs'

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const subscription = body

    if (!subscription.endpoint) {
      return NextResponse.json({ error: 'Missing subscription' }, { status: 400 })
    }

    // Delete old subscriptions with same p256dh key (same browser, different domain)
    await pool.query(
      `DELETE FROM push_subscriptions WHERE p256dh = $1 AND endpoint != $2`,
      [subscription.keys.p256dh, subscription.endpoint]
    )

    // Upsert by endpoint
    await pool.query(
      `INSERT INTO push_subscriptions (endpoint, auth, p256dh)
       VALUES ($1, $2, $3)
       ON CONFLICT (endpoint) DO UPDATE SET auth = $2, p256dh = $3`,
      [subscription.endpoint, subscription.keys.auth, subscription.keys.p256dh]
    )

    return NextResponse.json({ success: true })
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
