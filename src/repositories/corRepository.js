const { pool } = require('../config/database');

async function registrarLeitura({ carrinhoId, cor, valorBruto }) {
  const [result] = await pool.query(
    'INSERT INTO leituras_cor (carrinho_id, cor, valor_bruto) VALUES (?, ?, ?)',
    [carrinhoId, cor, valorBruto || null]
  );
  const [rows] = await pool.query('SELECT * FROM leituras_cor WHERE id = ?', [result.insertId]);
  return rows[0];
}

async function buscarUltimaLeitura(carrinhoId) {
  const [rows] = await pool.query(
    'SELECT * FROM leituras_cor WHERE carrinho_id = ? ORDER BY registrado_em DESC, id DESC LIMIT 1',
    [carrinhoId]
  );
  return rows[0] || null;
}

async function buscarHistorico(carrinhoId, limite = 50) {
  const [rows] = await pool.query(
    'SELECT * FROM leituras_cor WHERE carrinho_id = ? ORDER BY registrado_em DESC LIMIT ?',
    [carrinhoId, Number(limite)]
  );
  return rows;
}

module.exports = { registrarLeitura, buscarUltimaLeitura, buscarHistorico };
