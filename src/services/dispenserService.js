const carrinhoRepository = require('../repositories/carrinhoRepository');
const dispenserRepository = require('../repositories/dispenserRepository');
const logRepository = require('../repositories/logRepository');
const hardwareService = require('./hardwareService');

/**
 * Aciona o dispenser (abre o servo, registra a liberação de substância
 * e fecha novamente). Pode ser chamado manualmente pela API ou
 * futuramente por uma regra automática (ex.: sensor de cor indicando
 * deficiência nutricional).
 */
async function acionarDispenser({ carrinhoId, substancia, quantidade, duracaoSegundos, origem }) {
  const carrinho = await carrinhoRepository.buscarPorId(carrinhoId);
  if (!carrinho) {
    throw new Error('CARRINHO_NAO_ENCONTRADO');
  }

  await hardwareService.abrirDispenser(carrinhoId);
  await carrinhoRepository.atualizarEstadoDispenser(carrinhoId, 'aberto');

  const acionamento = await dispenserRepository.registrarAcionamento({
    carrinhoId,
    substancia,
    quantidade,
    duracaoSegundos,
    origem: origem || 'manual'
  });

  await hardwareService.fecharDispenser(carrinhoId);
  await carrinhoRepository.atualizarEstadoDispenser(carrinhoId, 'fechado');

  await logRepository.registrar({
    carrinhoId,
    tipo: 'dispenser',
    mensagem: `Dispenser acionado (${acionamento.substancia}), origem: ${acionamento.origem}.`,
    nivel: 'info'
  });

  return acionamento;
}

async function buscarUltimoAcionamento(carrinhoId) {
  return dispenserRepository.buscarUltimoAcionamento(carrinhoId);
}

async function buscarHistorico(carrinhoId, limite) {
  return dispenserRepository.buscarHistorico(carrinhoId, limite);
}

module.exports = { acionarDispenser, buscarUltimoAcionamento, buscarHistorico };
