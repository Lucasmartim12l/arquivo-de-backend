const { pool } = require('../config/database');

async function registrarPosicao({ carrinhoId, latitude, longitude }) {
  const [result] = await pool.query(
    'INSERT INTO localizacoes (carrinho_id, latitude, longitude) VALUES (?, ?, ?)',
    [carrinhoId, latitude, longitude]
  );
  const [rows] = await pool.query('SELECT * FROM localizacoes WHERE id = ?', [result.insertId]);
  return rows[0];
}

async function buscarUltimaPosicao(carrinhoId) {
  const [rows] = await pool.query(
    'SELECT * FROM localizacoes WHERE carrinho_id = ? ORDER BY registrado_em DESC, id DESC LIMIT 1',
    [carrinhoId]
  );
  return rows[0] || null;
}

async function buscarHistorico(carrinhoId, limite = 100) {
  const [rows] = await pool.query(
    'SELECT * FROM localizacoes WHERE carrinho_id = ? ORDER BY registrado_em DESC LIMIT ?',
    [carrinhoId, Number(limite)]
  );
  return rows;
}

module.exports = { registrarPosicao, buscarUltimaPosicao, buscarHistorico };
