const carrinhoRepository = require('../repositories/carrinhoRepository');
const gpsRepository = require('../repositories/gpsRepository');
const logRepository = require('../repositories/logRepository');

async function registrarPosicao({ carrinhoId, latitude, longitude }) {
  const carrinho = await carrinhoRepository.buscarPorId(carrinhoId);
  if (!carrinho) {
    throw new Error('CARRINHO_NAO_ENCONTRADO');
  }

  const posicao = await gpsRepository.registrarPosicao({ carrinhoId, latitude, longitude });

  await logRepository.registrar({
    carrinhoId,
    tipo: 'gps',
    mensagem: `Posição registrada (${latitude}, ${longitude}).`,
    nivel: 'info'
  });

  return posicao;
}

async function buscarUltimaPosicao(carrinhoId) {
  return gpsRepository.buscarUltimaPosicao(carrinhoId);
}

async function buscarHistorico(carrinhoId, limite) {
  return gpsRepository.buscarHistorico(carrinhoId, limite);
}

module.exports = { registrarPosicao, buscarUltimaPosicao, buscarHistorico };
