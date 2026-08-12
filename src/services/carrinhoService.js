const carrinhoRepository = require('../repositories/carrinhoRepository');
const logRepository = require('../repositories/logRepository');
const umidadeRepository = require('../repositories/umidadeRepository');
const gpsRepository = require('../repositories/gpsRepository');
const energiaRepository = require('../repositories/energiaRepository');
const irrigacaoRepository = require('../repositories/irrigacaoRepository');
const dispenserRepository = require('../repositories/dispenserRepository');

async function listarCarrinhos() {
  return carrinhoRepository.listarTodos();
}

async function buscarCarrinho(id) {
  return carrinhoRepository.buscarPorId(id);
}

async function criarCarrinho(dados) {
  const carrinho = await carrinhoRepository.criar(dados);
  await logRepository.registrar({
    carrinhoId: carrinho.id,
    tipo: 'cadastro',
    mensagem: `Carrinho "${carrinho.nome}" cadastrado.`,
    nivel: 'info'
  });
  return carrinho;
}

async function atualizarCarrinho(id, dados) {
  const campos = {
    nome: dados.nome,
    descricao: dados.descricao,
    umidade_minima: dados.umidadeMinima,
    status: dados.status
  };
  const carrinho = await carrinhoRepository.atualizar(id, campos);
  if (carrinho) {
    await logRepository.registrar({
      carrinhoId: id,
      tipo: 'atualizacao',
      mensagem: 'Dados do carrinho atualizados.',
      nivel: 'info'
    });
  }
  return carrinho;
}

async function atualizarStatusCarrinho(id, status) {
  const carrinho = await carrinhoRepository.atualizarStatus(id, status);
  if (carrinho) {
    await logRepository.registrar({
      carrinhoId: id,
      tipo: 'status',
      mensagem: `Status do carrinho alterado para "${status}".`,
      nivel: 'info'
    });
  }
  return carrinho;
}

async function removerCarrinho(id) {
  return carrinhoRepository.remover(id);
}

/**
 * Reúne o estado atual completo do carrinho (usado pelo dashboard).
 */
async function obterStatusCompleto(id) {
  const carrinho = await carrinhoRepository.buscarPorId(id);
  if (!carrinho) return null;

  const [umidade, localizacao, energia, irrigacaoAtiva, ultimoDispenser] = await Promise.all([
    umidadeRepository.buscarUltimaLeitura(id),
    gpsRepository.buscarUltimaPosicao(id),
    energiaRepository.buscarUltimaLeitura(id),
    irrigacaoRepository.buscarEmAndamento(id),
    dispenserRepository.buscarUltimoAcionamento(id)
  ]);

  return {
    carrinho,
    umidadeAtual: umidade,
    localizacaoAtual: localizacao,
    energiaAtual: energia,
    irrigacaoEmAndamento: irrigacaoAtiva,
    ultimoAcionamentoDispenser: ultimoDispenser,
    alertaUmidadeBaixa: umidade ? Boolean(umidade.abaixo_do_limite) : false
  };
}

module.exports = {
  listarCarrinhos,
  buscarCarrinho,
  criarCarrinho,
  atualizarCarrinho,
  atualizarStatusCarrinho,
  removerCarrinho,
  obterStatusCompleto
};
