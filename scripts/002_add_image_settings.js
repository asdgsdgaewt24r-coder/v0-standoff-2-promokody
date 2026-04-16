import pg from 'pg'

const { Pool } = pg

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DATABASE_SSL === 'true' ? { rejectUnauthorized: false } : false,
})

const sql = `
ALTER TABLE sub_tasks
  ADD COLUMN IF NOT EXISTS image_position TEXT NOT NULL DEFAULT 'center',
  ADD COLUMN IF NOT EXISTS image_scale INT NOT NULL DEFAULT 100,
  ADD COLUMN IF NOT EXISTS image_fit TEXT NOT NULL DEFAULT 'cover';
`

async function run() {
  const client = await pool.connect()
  try {
    console.log('Running migration 002_add_image_settings...')
    await client.query(sql)
    console.log('Done! Added image_position, image_scale, image_fit columns to sub_tasks.')
  } catch (err) {
    console.error('Migration failed:', err)
    process.exit(1)
  } finally {
    client.release()
    await pool.end()
  }
}

run()
