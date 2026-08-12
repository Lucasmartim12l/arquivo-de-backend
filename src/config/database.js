/**
 * Configuração da conexão com o MySQL usando mysql2/promise e connection pool.
 * As credenciais vêm SEMPRE de variáveis de ambiente (.env) — nunca hardcoded.
 */
require('dotenv').config();
const mysql = require('mysql2/promise');

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  port: process.env.DB_PORT ? Number(process.env.DB_PORT) : 3306,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  dateStrings: true
});

/**
 * Testa a conexão com o banco ao iniciar o servidor.
 */
async function testConnection() {
  try {
    const connection = await pool.getConnection();
    console.log('[database] Conexão com o MySQL estabelecida com sucesso.');
    connection.release();
  } catch (error) {
    console.error('[database] Falha ao conectar ao MySQL:', error.message);
    throw error;
  }
}

module.exports = { pool, testConnection };
