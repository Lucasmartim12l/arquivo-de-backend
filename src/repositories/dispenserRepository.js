const { pool } = require('../config/database');

async function registrarAcionamento({ carrinhoId, substancia, quantidade, duracaoSegundos, origem }) {
  const [result] = await pool.query(
    `INSERT INTO acionamentos_dispenser
       (carrinho_id, substancia, quantidade, duracao_segundos, origem)
     VALUES (?, ?, ?, ?, ?)`,
    [
      carrinhoId,
      substancia || 'fertilizante',
      quantidade !== undefined ? quantidade : null,
      duracaoSegundos !== undefined ? duracaoSegundos : null,
      origem || 'manual'
    ]
  );
  const [rows] = await pool.query('SELECT * FROM acionamentos_dispenser WHERE id = ?', [result.insertId]);
  return rows[0];
}

async function buscarUltimoAcionamento(carrinhoId) {
  const [rows] = await pool.query(
    'SELECT * FROM acionamentos_dispenser WHERE carrinho_id = ? ORDER BY acionado_em DESC, id DESC LIMIT 1',
    [carrinhoId]
  );
  return rows[0] || null;
}

async function buscarHistorico(carrinhoId, limite = 50) {
  const [rows] = await pool.query(
    'SELECT * FROM acionamentos_dispenser WHERE carrinho_id = ? ORDER BY acionado_em DESC LIMIT ?',
    [carrinhoId, Number(limite)]
  );
  return rows;
}

module.exports = { registrarAcionamento, buscarUltimoAcionamento, buscarHistorico };
