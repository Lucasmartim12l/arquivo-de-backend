const carrinhoRepository = require('../repositories/carrinhoRepository');
const energiaRepository = require('../repositories/energiaRepository');

/**
 * Registra informações de energia da placa solar / bateria.
 * Se o hardware ainda não enviar tensão/corrente/potência reais,
 * os campos podem ser enviados como null — a estrutura já
 * comporta esses dados quando estiverem disponíveis.
 */
async function registrarLeitura({ carrinhoId, tensao, corrente, potencia, nivelBateria }) {
  const carrinho = await carrinhoRepository.buscarPorId(carrinhoId);
  if (!carrinho) {
    throw new Error('CARRINHO_NAO_ENCONTRADO');
  }
  return energiaRepository.registrarLeitura({ carrinhoId, tensao, corrente, potencia, nivelBateria });
}

async function buscarUltimaLeitura(carrinhoId) {
  return energiaRepository.buscarUltimaLeitura(carrinhoId);
}

async function buscarHistorico(carrinhoId, limite) {
  return energiaRepository.buscarHistorico(carrinhoId, limite);
}

module.exports = { registrarLeitura, buscarUltimaLeitura, buscarHistorico };
