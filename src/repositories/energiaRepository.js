const { pool } = require('../config/database');

async function registrarLeitura({ carrinhoId, tensao, corrente, potencia, nivelBateria }) {
  const [result] = await pool.query(
    `INSERT INTO energia (carrinho_id, tensao, corrente, potencia, nivel_bateria)
     VALUES (?, ?, ?, ?, ?)`,
    [
      carrinhoId,
      tensao !== undefined ? tensao : null,
      corrente !== undefined ? corrente : null,
      potencia !== undefined ? potencia : null,
      nivelBateria !== undefined ? nivelBateria : null
    ]
  );
  const [rows] = await pool.query('SELECT * FROM energia WHERE id = ?', [result.insertId]);
  return rows[0];
}

async function buscarUltimaLeitura(carrinhoId) {
  const [rows] = await pool.query(
    'SELECT * FROM energia WHERE carrinho_id = ? ORDER BY registrado_em DESC, id DESC LIMIT 1',
    [carrinhoId]
  );
  return rows[0] || null;
}

async function buscarHistorico(carrinhoId, limite = 50) {
  const [rows] = await pool.query(
    'SELECT * FROM energia WHERE carrinho_id = ? ORDER BY registrado_em DESC LIMIT ?',
    [carrinhoId, Number(limite)]
  );
  return rows;
}

module.exports = { registrarLeitura, buscarUltimaLeitura, buscarHistorico };
