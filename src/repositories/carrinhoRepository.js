const { pool } = require('../config/database');

async function listarTodos() {
  const [rows] = await pool.query('SELECT * FROM carrinhos ORDER BY id');
  return rows;
}

async function buscarPorId(id) {
  const [rows] = await pool.query('SELECT * FROM carrinhos WHERE id = ?', [id]);
  return rows[0] || null;
}

async function criar({ nome, descricao, umidadeMinima }) {
  const [result] = await pool.query(
    'INSERT INTO carrinhos (nome, descricao, umidade_minima) VALUES (?, ?, ?)',
    [nome, descricao || null, umidadeMinima !== undefined ? umidadeMinima : 30.0]
  );
  return buscarPorId(result.insertId);
}

async function atualizar(id, campos) {
  const permitidos = ['nome', 'descricao', 'umidade_minima', 'status'];
  const sets = [];
  const valores = [];

  for (const [chave, valor] of Object.entries(campos)) {
    if (permitidos.includes(chave) && valor !== undefined) {
      sets.push(`${chave} = ?`);
      valores.push(valor);
    }
  }
  if (sets.length === 0) return buscarPorId(id);

  valores.push(id);
  await pool.query(`UPDATE carrinhos SET ${sets.join(', ')} WHERE id = ?`, valores);
  return buscarPorId(id);
}

async function atualizarStatus(id, status) {
  await pool.query('UPDATE carrinhos SET status = ? WHERE id = ?', [status, id]);
  return buscarPorId(id);
}

async function atualizarEstadoBomba(id, estado) {
  await pool.query('UPDATE carrinhos SET estado_bomba = ? WHERE id = ?', [estado, id]);
}

async function atualizarEstadoDispenser(id, estado) {
  await pool.query('UPDATE carrinhos SET estado_dispenser = ? WHERE id = ?', [estado, id]);
}

async function remover(id) {
  const [result] = await pool.query('DELETE FROM carrinhos WHERE id = ?', [id]);
  return result.affectedRows > 0;
}

module.exports = {
  listarTodos,
  buscarPorId,
  criar,
  atualizar,
  atualizarStatus,
  atualizarEstadoBomba,
  atualizarEstadoDispenser,
  remover
};
