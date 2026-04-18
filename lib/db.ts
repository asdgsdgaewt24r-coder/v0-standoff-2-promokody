import { Pool } from 'pg'

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DATABASE_SSL === 'true' ? { rejectUnauthorized: false } : false,
  max: 20,
  min: 2,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 5000,
  statement_timeout: 10000,
  query_timeout: 10000,
  keepAlive: true,
  keepAliveInitialDelayMillis: 10000,
  // Shows up in pg_stat_activity so slow-query debugging can identify
  // which process is responsible when there are multiple clients on the DB.
  application_name: 'myapp-web',
})

// Don't crash the app on pool errors
pool.on('error', (err) => {
  console.error('[db] Unexpected pool error:', err)
})

export default pool
