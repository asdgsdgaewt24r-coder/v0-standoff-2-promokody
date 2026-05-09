import { NextRequest, NextResponse } from 'next/server'
import pool from '@/lib/db'
import { requireAdmin } from '@/lib/admin-auth'

export async function GET(request: NextRequest) {
  const admin = await requireAdmin(request)
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  try {
    // Create brawl_tasks table (mirrors sub_tasks structure)
    await pool.query(`
      CREATE TABLE IF NOT EXISTS brawl_tasks (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        position INTEGER NOT NULL DEFAULT 0,
        title TEXT NOT NULL DEFAULT '',
        description TEXT NOT NULL DEFAULT '',
        image_url TEXT,
        image_position TEXT NOT NULL DEFAULT 'center',
        image_scale INTEGER NOT NULL DEFAULT 100,
        image_fit TEXT NOT NULL DEFAULT 'cover',
        button_text TEXT NOT NULL DEFAULT '',
        button_url TEXT NOT NULL DEFAULT '',
        button_color TEXT NOT NULL DEFAULT '#FFD700',
        badge_text TEXT,
        is_active BOOLEAN NOT NULL DEFAULT true,
        timer_enabled BOOLEAN NOT NULL DEFAULT false,
        timer_seconds INTEGER NOT NULL DEFAULT 30,
        is_push_task BOOLEAN NOT NULL DEFAULT false,
        is_verify_task BOOLEAN NOT NULL DEFAULT false,
        created_at TIMESTAMPTZ NOT NULL DEFAULT now()
      )
    `)

    // Create brawl_reviews table (mirrors reviews structure)
    await pool.query(`
      CREATE TABLE IF NOT EXISTS brawl_reviews (
        id SERIAL PRIMARY KEY,
        username TEXT NOT NULL DEFAULT '',
        avatar TEXT,
        text TEXT NOT NULL DEFAULT '',
        rating INTEGER NOT NULL DEFAULT 5,
        is_visible BOOLEAN NOT NULL DEFAULT true,
        created_at TIMESTAMPTZ NOT NULL DEFAULT now()
      )
    `)

    // Create brawl_completion_screen table (mirrors sub_completion_screen)
    await pool.query(`
      CREATE TABLE IF NOT EXISTS brawl_completion_screen (
        id SERIAL PRIMARY KEY,
        title TEXT NOT NULL DEFAULT 'Brawl Pass Plus получен!',
        subtitle TEXT NOT NULL DEFAULT 'Все задания выполнены. Твой Brawl Pass Plus уже активируется!',
        button_text TEXT NOT NULL DEFAULT 'Получить Brawl Pass Plus',
        button_url TEXT NOT NULL DEFAULT '',
        button_color TEXT NOT NULL DEFAULT '#FFD700',
        footer_text TEXT,
        image_url TEXT,
        created_at TIMESTAMPTZ NOT NULL DEFAULT now()
      )
    `)

    // Insert default row for brawl_completion_screen if empty
    await pool.query(`
      INSERT INTO brawl_completion_screen (id, title, subtitle, button_text, button_color)
      SELECT 1, 'Brawl Pass Plus получен!', 'Все задания выполнены. Твой Brawl Pass Plus активируется!', 'Получить Brawl Pass Plus', '#FFD700'
      WHERE NOT EXISTS (SELECT 1 FROM brawl_completion_screen)
    `)

    return NextResponse.json({ success: true })
  } catch (err) {
    return NextResponse.json({ success: false, error: String(err) }, { status: 500 })
  }
}
