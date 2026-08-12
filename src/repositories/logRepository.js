const { pool } = require('../config/database');

async function registrar({ carrinhoId, tipo, mensagem, nivel }) {
  await pool.query(
    'INSERT INTO logs (carrinho_id, tipo, mensagem, nivel) VALUES (?, ?, ?, ?)',
    [carrinhoId !== undefined ? carrinhoId : null, tipo, mensagem, nivel || 'info']
  );
}

async function buscarPorCarrinho(carrinhoId, limite = 100) {
  const [rows] = await pool.query(
    'SELECT * FROM logs WHERE carrinho_id = ? ORDER BY criado_em DESC LIMIT ?',
    [carrinhoId, Number(limite)]
  );
  return rows;
}

module.exports = { registrar, buscarPorCarrinho };
