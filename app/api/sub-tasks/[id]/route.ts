import { NextRequest, NextResponse } from 'next/server'
import pool from '@/lib/db'

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const body = await request.json()
    const keys = Object.keys(body)
    const fields = keys.map((k, i) => `${k} = $${i + 1}`).join(', ')
    const values = [...Object.values(body), id]
    await pool.query(`UPDATE sub_tasks SET ${fields} WHERE id = $${values.length}`, values)
    return NextResponse.json({ success: true })
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function DELETE(_: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    await pool.query(`DELETE FROM sub_tasks WHERE id = $1`, [id])
    return NextResponse.json({ success: true })
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
