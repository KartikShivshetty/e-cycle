import fs from 'fs';
import path from 'path';
import mysql from 'mysql2/promise';
import { pool } from './db';

/**
 * Initializes and seeds the MySQL database automatically on first boot
 * when the `users` table does not yet exist.
 */
export async function initDbIfNeeded(): Promise<void> {
  try {
    const [rows] = await pool.query<mysql.RowDataPacket[]>(
      `SELECT COUNT(*) AS cnt FROM information_schema.tables
       WHERE table_schema = DATABASE() AND table_name = 'users'`
    );
    if (rows[0]?.cnt > 0) {
      return;
    }

    const schemaPath = path.resolve(__dirname, '../../sql/schema.sql');
    const seedPath = path.resolve(__dirname, '../../sql/seed.sql');
    if (!fs.existsSync(schemaPath) || !fs.existsSync(seedPath)) {
      console.warn('⚠️ SQL init files not found; skipping auto-initialization.');
      return;
    }

    const stripDbDirectives = (sql: string): string =>
      sql
        .replace(/^\s*CREATE\s+DATABASE\s+.*?;\s*$/gim, '')
        .replace(/^\s*USE\s+.*?;\s*$/gim, '');

    const schemaSql = stripDbDirectives(fs.readFileSync(schemaPath, 'utf8'));
    const seedSql = stripDbDirectives(fs.readFileSync(seedPath, 'utf8'));

    const conn = await mysql.createConnection({
      host: process.env.DB_HOST || '127.0.0.1',
      port: Number(process.env.DB_PORT) || 3306,
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '1234',
      database: process.env.DB_NAME || 'ecycle_db',
      ssl: { rejectUnauthorized: false },
      multipleStatements: true,
    });

    try {
      await conn.query(schemaSql);
      await conn.query(seedSql);
      console.log('✅ Initialized and seeded ecycle_db automatically.');
    } finally {
      await conn.end();
    }
  } catch (err) {
    console.error('⚠️ Auto DB initialization error:', err);
  }
}
