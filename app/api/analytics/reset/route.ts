import { NextResponse } from 'next/server'
import pool from '@/lib/db'

export async function POST() {
  try {
    await pool.query(`DELETE FROM analytics WHERE created_at >= '2000-01-01'`)
    return NextResponse.json({ success: true })
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
