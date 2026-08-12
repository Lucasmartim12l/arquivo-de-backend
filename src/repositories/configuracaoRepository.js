const { pool } = require('../config/database');

async function obterUmidadeMinima(carrinhoId) {
  const [rows] = await pool.query('SELECT umidade_minima FROM carrinhos WHERE id = ?', [carrinhoId]);
  return rows[0] ? Number(rows[0].umidade_minima) : null;
}

async function definirUmidadeMinima(carrinhoId, valor) {
  await pool.query('UPDATE carrinhos SET umidade_minima = ? WHERE id = ?', [valor, carrinhoId]);
  await pool.query(
    `INSERT INTO configuracoes (carrinho_id, chave, valor)
     VALUES (?, 'umidade_minima', ?)
     ON DUPLICATE KEY UPDATE valor = ?`,
    [carrinhoId, String(valor), String(valor)]
  );
}

module.exports = { obterUmidadeMinima, definirUmidadeMinima };
