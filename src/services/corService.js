const carrinhoRepository = require('../repositories/carrinhoRepository');
const corRepository = require('../repositories/corRepository');
const logRepository = require('../repositories/logRepository');

/**
 * Registra a leitura do sensor de cor. A estrutura já fica preparada
 * para, futuramente, cruzar a cor identificada com regras de condição
 * das plantas/solo (ex.: folhas amareladas -> possível deficiência).
 */
async function registrarLeitura({ carrinhoId, cor, valorBruto }) {
  const carrinho = await carrinhoRepository.buscarPorId(carrinhoId);
  if (!carrinho) {
    throw new Error('CARRINHO_NAO_ENCONTRADO');
  }

  const leitura = await corRepository.registrarLeitura({ carrinhoId, cor, valorBruto });

  await logRepository.registrar({
    carrinhoId,
    tipo: 'sensor_cor',
    mensagem: `Cor identificada: ${cor}.`,
    nivel: 'info'
  });

  return leitura;
}

async function buscarUltimaLeitura(carrinhoId) {
  return corRepository.buscarUltimaLeitura(carrinhoId);
}

async function buscarHistorico(carrinhoId, limite) {
  return corRepository.buscarHistorico(carrinhoId, limite);
}

module.exports = { registrarLeitura, buscarUltimaLeitura, buscarHistorico };
