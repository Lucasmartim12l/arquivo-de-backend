const carrinhoRepository = require('../repositories/carrinhoRepository');
const umidadeRepository = require('../repositories/umidadeRepository');
const irrigacaoRepository = require('../repositories/irrigacaoRepository');
const logRepository = require('../repositories/logRepository');
const hardwareService = require('./hardwareService');

/**
 * Fluxo de automação disparado sempre que uma nova leitura de umidade chega:
 *
 * 1. Recebe a leitura (via controller).
 * 2. Valida os dados (via utils/validators, antes de chegar aqui).
 * 3. Salva a leitura no MySQL.
 * 4. Busca o limite mínimo configurado para o carrinho.
 * 5. Compara a umidade atual com o limite.
 * 6. Se estiver abaixo do limite: registra a necessidade, aciona a bomba
 *    e inicia uma irrigação (caso não haja uma em andamento).
 */
async function processarLeituraUmidade({ carrinhoId, umidade }) {
  const carrinho = await carrinhoRepository.buscarPorId(carrinhoId);
  if (!carrinho) {
    throw new Error('CARRINHO_NAO_ENCONTRADO');
  }

  const limiteMinimo = Number(carrinho.umidade_minima);
  const abaixoDoLimite = Number(umidade) < limiteMinimo;

  const leitura = await umidadeRepository.registrarLeitura({
    carrinhoId,
    umidade,
    abaixoDoLimite
  });

  let irrigacaoIniciada = null;

  if (abaixoDoLimite) {
    await logRepository.registrar({
      carrinhoId,
      tipo: 'umidade',
      mensagem: `Umidade (${umidade}%) abaixo do limite mínimo (${limiteMinimo}%). Irrigação necessária.`,
      nivel: 'alerta'
    });

    const emAndamento = await irrigacaoRepository.buscarEmAndamento(carrinhoId);
    if (!emAndamento) {
      irrigacaoIniciada = await iniciarIrrigacao({ carrinhoId, origem: 'automatica', umidadeNoInicio: umidade });
    }
  }

  return { leitura, irrigacaoIniciada, abaixoDoLimite, limiteMinimo };
}

async function iniciarIrrigacao({ carrinhoId, origem = 'automatica', umidadeNoInicio }) {
  const carrinho = await carrinhoRepository.buscarPorId(carrinhoId);
  if (!carrinho) {
    throw new Error('CARRINHO_NAO_ENCONTRADO');
  }

  const irrigacao = await irrigacaoRepository.iniciar({ carrinhoId, origem, umidadeNoInicio });

  await hardwareService.ligarBomba(carrinhoId);
  await carrinhoRepository.atualizarEstadoBomba(carrinhoId, 'ligada');

  await logRepository.registrar({
    carrinhoId,
    tipo: 'irrigacao',
    mensagem: `Irrigação iniciada (origem: ${origem}).`,
    nivel: 'info'
  });

  return irrigacao;
}

async function pararIrrigacao(carrinhoId) {
  const emAndamento = await irrigacaoRepository.buscarEmAndamento(carrinhoId);
  if (!emAndamento) {
    return null;
  }

  const irrigacaoFinalizada = await irrigacaoRepository.finalizar(emAndamento.id);

  await hardwareService.desligarBomba(carrinhoId);
  await carrinhoRepository.atualizarEstadoBomba(carrinhoId, 'desligada');

  await logRepository.registrar({
    carrinhoId,
    tipo: 'irrigacao',
    mensagem: `Irrigação finalizada. Duração: ${irrigacaoFinalizada.duracao_segundos}s.`,
    nivel: 'info'
  });

  return irrigacaoFinalizada;
}

async function buscarIrrigacaoAtual(carrinhoId) {
  return irrigacaoRepository.buscarEmAndamento(carrinhoId);
}

async function buscarHistorico(carrinhoId, limite) {
  return irrigacaoRepository.buscarHistorico(carrinhoId, limite);
}

module.exports = {
  processarLeituraUmidade,
  iniciarIrrigacao,
  pararIrrigacao,
  buscarIrrigacaoAtual,
  buscarHistorico
};
