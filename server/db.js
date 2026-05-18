/**
 * MySQL database layer (mysql2/promise pool).
 *
 * - `query(sql, params)` returns:
 *     - array of rows for SELECT
 *     - { insertId, affectedRows } for INSERT
 *     - { affectedRows } for UPDATE / DELETE
 * - Placeholders use `?` (mysql2 native)
 *
 * Configure via .env:
 *   DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME
 *   DB_SOCKET (optional — overrides host/port when using unix socket)
 */
const mysql = require('mysql2/promise');

const config = {
  host: process.env.DB_HOST || '127.0.0.1',
  port: parseInt(process.env.DB_PORT, 10) || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'panchangpro',
  charset: 'utf8mb4',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  multipleStatements: false,
  dateStrings: true,
};
if (process.env.DB_SOCKET) {
  config.socketPath = process.env.DB_SOCKET;
  delete config.host;
  delete config.port;
}

const pool = mysql.createPool(config);

function isSelect(sql) {
  return /^\s*(select|show|describe|explain|with)\b/i.test(sql);
}

async function query(sql, params = []) {
  const [result] = await pool.execute(sql, params);
  if (isSelect(sql)) return result;
  return {
    insertId: result.insertId,
    affectedRows: result.affectedRows,
  };
}

async function queryOne(sql, params = []) {
  const rows = await query(sql, params);
  if (Array.isArray(rows)) return rows[0] || null;
  return null;
}

async function ensureDatabase() {
  // Create the database if it doesn't exist (using a connection without db selected).
  const tmpCfg = { ...config };
  const dbName = tmpCfg.database;
  delete tmpCfg.database;
  const conn = await mysql.createConnection(tmpCfg);
  try {
    await conn.query(
      `CREATE DATABASE IF NOT EXISTS \`${dbName}\` DEFAULT CHARACTER SET utf8mb4 DEFAULT COLLATE utf8mb4_unicode_ci`
    );
  } finally {
    await conn.end();
  }
}

module.exports = { pool, query, queryOne, ensureDatabase };
