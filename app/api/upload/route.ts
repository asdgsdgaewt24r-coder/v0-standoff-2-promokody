import { NextRequest, NextResponse } from 'next/server'

export const runtime = 'nodejs'
import { writeFile } from 'fs/promises'
import { join } from 'path'
import sharp from 'sharp'
import pool from '@/lib/db'
import { ensureUploadsDir } from '@/lib/ensure-uploads'

export async function POST(request: NextRequest) {
  try {
    // Auth check — only admin can upload
    const token = request.cookies.get('admin_session')?.value
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    const { rows } = await pool.query(
      `SELECT id FROM admin_sessions WHERE token = $1 AND expires_at > NOW() LIMIT 1`,
      [token]
    )
    if (!rows.length) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const formData = await request.formData()
    const file = formData.get('file') as File

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 })
    }

    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp']
    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json({ error: 'Invalid file type. Only JPEG, PNG, GIF and WebP allowed.' }, { status: 400 })
    }

    const maxSize = 10 * 1024 * 1024 // 10MB
    if (file.size > maxSize) {
      return NextResponse.json({ error: 'File too large. Max 10MB.' }, { status: 400 })
    }

    const uploadsDir = await ensureUploadsDir()

    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)

    const isAnimatedGif = file.type === 'image/gif'
    const fileName = `${Date.now()}-${Math.random().toString(36).substring(2, 9)}.${isAnimatedGif ? 'gif' : 'webp'}`
    const filePath = join(uploadsDir, fileName)

    if (isAnimatedGif) {
      // Don't recompress animated GIFs — would lose animation
      await writeFile(filePath, buffer)
    } else {
      // Resize (max 1600px wide), strip metadata, convert to WebP for smaller size
      await sharp(buffer)
        .rotate() // auto-orient based on EXIF
        .resize({ width: 1600, height: 1600, fit: 'inside', withoutEnlargement: true })
        .webp({ quality: 85, effort: 4 })
        .toFile(filePath)
    }

    const url = `/uploads/${fileName}`
    return NextResponse.json({ url, filename: fileName })
  } catch (error) {
    console.error('Upload error:', error)
    return NextResponse.json({ error: 'Upload failed' }, { status: 500 })
  }
}
