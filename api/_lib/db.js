// MySQL connection pool + automatic table creation.
// Works locally and on Vercel (serverless). Set DATABASE_URL in your environment.
import mysql from 'mysql2/promise';

let pool;
let schemaReady;

export function getPool() {
  if (!pool) {
    const env = process.env;
    // Option 1: DATABASE_URL=mysql://user:pass@host:port/db
    // Option 2: the TIDB_* variables that the TiDB Cloud Vercel integration adds automatically
    let conn;
    if (env.DATABASE_URL) conn = { uri: env.DATABASE_URL };
    else if (env.TIDB_HOST) {
      conn = {
        host: env.TIDB_HOST, port: Number(env.TIDB_PORT || 4000),
        user: env.TIDB_USER, password: env.TIDB_PASSWORD, database: env.TIDB_DATABASE || 'test',
      };
    } else throw new Error('DATABASE_URL is not set. Copy .env.example to .env and fill it in.');
    const useSSL = String(env.DB_SSL || '').toLowerCase() === 'true' || (!env.DATABASE_URL && !!env.TIDB_HOST);
    // Dates are grouped by day in this timezone (India by default).
    const tz = env.DB_TIMEZONE || '+05:30';
    pool = mysql.createPool({
      ...conn,
      timezone: tz,
      waitForConnections: true,
      connectionLimit: 3, // keep small: each serverless instance opens its own pool
      ssl: useSSL ? { rejectUnauthorized: true, minVersion: 'TLSv1.2' } : undefined,
    });
    pool.pool.on('connection', (conn) => conn.query(`SET time_zone = '${tz.replace(/[^+\-\d:]/g, '')}'`));
  }
  return pool;
}

const TABLES = [
  `CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    username VARCHAR(40) NOT NULL UNIQUE,
    email VARCHAR(150) NOT NULL UNIQUE,
    password_hash VARCHAR(100) NOT NULL,
    bio VARCHAR(300) NOT NULL DEFAULT '',
    avatar_url MEDIUMTEXT NULL,
    theme_id VARCHAR(40) NOT NULL DEFAULT 'classic',
    show_enquiry TINYINT(1) NOT NULL DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  )`,
  `CREATE TABLE IF NOT EXISTS links (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    title VARCHAR(120) NOT NULL,
    type VARCHAR(30) NOT NULL DEFAULT 'custom',
    value VARCHAR(600) NOT NULL,
    url VARCHAR(700) NOT NULL,
    position INT NOT NULL DEFAULT 0,
    is_active TINYINT(1) NOT NULL DEFAULT 1,
    is_featured TINYINT(1) NOT NULL DEFAULT 0,
    clicks INT NOT NULL DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_links_user (user_id),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  )`,
  `CREATE TABLE IF NOT EXISTS link_clicks (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    link_id INT NOT NULL,
    user_id INT NOT NULL,
    clicked_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_clicks_user_time (user_id, clicked_at),
    FOREIGN KEY (link_id) REFERENCES links(id) ON DELETE CASCADE
  )`,
  `CREATE TABLE IF NOT EXISTS page_views (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    viewed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_views_user_time (user_id, viewed_at),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  )`,
  `CREATE TABLE IF NOT EXISTS enquiries (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    name VARCHAR(100) NOT NULL,
    contact VARCHAR(150) NOT NULL,
    message TEXT NOT NULL,
    attended TINYINT(1) NOT NULL DEFAULT 0,
    note VARCHAR(300) NOT NULL DEFAULT '',
    attended_at TIMESTAMP NULL DEFAULT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_enq_user (user_id),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  )`,
  `CREATE TABLE IF NOT EXISTS purchases (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    theme_id VARCHAR(40) NOT NULL,
    amount INT NOT NULL,
    payment_ref VARCHAR(100) NOT NULL,
    mode VARCHAR(12) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY uniq_user_theme (user_id, theme_id),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  )`,
];

export function ensureSchema() {
  if (!schemaReady) {
    schemaReady = (async () => {
      const p = getPool();
      for (const sql of TABLES) await p.query(sql);
    })().catch((err) => {
      schemaReady = null; // retry on next request
      throw err;
    });
  }
  return schemaReady;
}

export async function query(sql, params = []) {
  await ensureSchema();
  const [rows] = await getPool().query(sql, params);
  return rows;
}
