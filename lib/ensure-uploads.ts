import { mkdir } from 'fs/promises'
import { join, isAbsolute } from 'path'
import { existsSync } from 'fs'

/**
 * Returns the absolute path to the uploads directory.
 * Priority:
 *   1. UPLOADS_DIR env variable (recommended for production — persists across deploys)
 *   2. Falls back to <project>/public/uploads (dev)
 */
export function getUploadsDir(): string {
  const envDir = process.env.UPLOADS_DIR?.trim()
  if (envDir) {
    return isAbsolute(envDir) ? envDir : join(process.cwd(), envDir)
  }
  return join(process.cwd(), 'public', 'uploads')
}

export async function ensureUploadsDir(): Promise<string> {
  const dir = getUploadsDir()
  if (!existsSync(dir)) {
    await mkdir(dir, { recursive: true })
  }
  return dir
}
