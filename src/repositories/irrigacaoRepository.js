const { pool } = require('../config/database');

async function iniciar({ carrinhoId, origem, umidadeNoInicio }) {
  const [result] = await pool.query(
    `INSERT INTO irrigacoes (carrinho_id, origem, umidade_no_inicio, status)
     VALUES (?, ?, ?, 'em_andamento')`,
    [carrinhoId, origem || 'automatica', umidadeNoInicio !== undefined ? umidadeNoInicio : null]
  );
  return buscarPorId(result.insertId);
}

async function buscarPorId(id) {
  const [rows] = await pool.query('SELECT * FROM irrigacoes WHERE id = ?', [id]);
  return rows[0] || null;
}

async function buscarEmAndamento(carrinhoId) {
  const [rows] = await pool.query(
    `SELECT * FROM irrigacoes WHERE carrinho_id = ? AND status = 'em_andamento'
     ORDER BY iniciado_em DESC LIMIT 1`,
    [carrinhoId]
  );
  return rows[0] || null;
}

async function finalizar(id) {
  const irrigacao = await buscarPorId(id);
  if (!irrigacao) return null;

  const [rows] = await pool.query('SELECT NOW() as agora');
  await pool.query(
    `UPDATE irrigacoes
     SET status = 'concluida',
         finalizado_em = NOW(),
         duracao_segundos = TIMESTAMPDIFF(SECOND, iniciado_em, NOW())
     WHERE id = ?`,
    [id]
  );
  return buscarPorId(id);
}

async function buscarHistorico(carrinhoId, limite = 50) {
  const [rows] = await pool.query(
    'SELECT * FROM irrigacoes WHERE carrinho_id = ? ORDER BY iniciado_em DESC LIMIT ?',
    [carrinhoId, Number(limite)]
  );
  return rows;
}

module.exports = { iniciar, buscarPorId, buscarEmAndamento, finalizar, buscarHistorico };
