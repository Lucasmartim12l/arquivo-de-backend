const { pool } = require('../config/database');

async function registrarLeitura({ carrinhoId, umidade, abaixoDoLimite }) {
  const [result] = await pool.query(
    'INSERT INTO leituras_umidade (carrinho_id, umidade, abaixo_do_limite) VALUES (?, ?, ?)',
    [carrinhoId, umidade, abaixoDoLimite ? 1 : 0]
  );
  const [rows] = await pool.query('SELECT * FROM leituras_umidade WHERE id = ?', [result.insertId]);
  return rows[0];
}

async function buscarUltimaLeitura(carrinhoId) {
  const [rows] = await pool.query(
    'SELECT * FROM leituras_umidade WHERE carrinho_id = ? ORDER BY registrado_em DESC, id DESC LIMIT 1',
    [carrinhoId]
  );
  return rows[0] || null;
}

async function buscarHistorico(carrinhoId, limite = 50) {
  const [rows] = await pool.query(
    'SELECT * FROM leituras_umidade WHERE carrinho_id = ? ORDER BY registrado_em DESC, id DESC LIMIT ?',
    [carrinhoId, Number(limite)]
  );
  return rows;
}

module.exports = { registrarLeitura, buscarUltimaLeitura, buscarHistorico };
