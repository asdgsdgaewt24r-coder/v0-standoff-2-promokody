import { NextResponse } from 'next/server'
import pool from '@/lib/db'

export async function GET() {
  try {
    const { rows } = await pool.query(`SELECT COUNT(*)::int as count FROM push_subscriptions`)
    return NextResponse.json({ count: rows[0].count })
  } catch {
    return NextResponse.json({ count: 0 })
  }
}
