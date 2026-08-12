const irrigacaoService = require('../services/irrigacaoService');
const umidadeRepository = require('../repositories/umidadeRepository');
const configuracaoRepository = require('../repositories/configuracaoRepository');
const asyncHandler = require('../utils/asyncHandler');
const { ok, created, badRequest, notFound } = require('../utils/httpResponse');
const { validarCarrinhoId, validarLeituraUmidade } = require('../utils/validators');

/**
 * Recebe uma nova leitura do sensor de umidade e dispara a automação
 * completa (salvar leitura, comparar com limite, acionar irrigação
 * se necessário) através do irrigacaoService.
 */
const registrarLeitura = asyncHandler(async (req, res) => {
  const erro = validarLeituraUmidade(req.body);
  if (erro) return badRequest(res, erro);

  try {
    const resultado = await irrigacaoService.processarLeituraUmidade({
      carrinhoId: Number(req.body.carrinhoId),
      umidade: Number(req.body.umidade)
    });
    return created(res, resultado);
  } catch (error) {
    if (error.message === 'CARRINHO_NAO_ENCONTRADO') return notFound(res, 'Carrinho não encontrado.');
    throw error;
  }
});

const buscarAtual = asyncHandler(async (req, res) => {
  const erroId = validarCarrinhoId(req.params.carrinhoId);
  if (erroId) return badRequest(res, erroId);

  const leitura = await umidadeRepository.buscarUltimaLeitura(req.params.carrinhoId);
  return ok(res, leitura);
});

const buscarHistorico = asyncHandler(async (req, res) => {
  const erroId = validarCarrinhoId(req.params.carrinhoId);
  if (erroId) return badRequest(res, erroId);

  const historico = await umidadeRepository.buscarHistorico(req.params.carrinhoId, req.query.limite);
  return ok(res, historico);
});

const definirLimite = asyncHandler(async (req, res) => {
  const erroId = validarCarrinhoId(req.params.carrinhoId);
  if (erroId) return badRequest(res, erroId);

  const { umidadeMinima } = req.body;
  if (umidadeMinima === undefined || Number.isNaN(Number(umidadeMinima))) {
    return badRequest(res, 'O campo "umidadeMinima" é obrigatório e deve ser numérico.');
  }

  await configuracaoRepository.definirUmidadeMinima(req.params.carrinhoId, Number(umidadeMinima));
  return ok(res, { carrinhoId: Number(req.params.carrinhoId), umidadeMinima: Number(umidadeMinima) });
});

module.exports = { registrarLeitura, buscarAtual, buscarHistorico, definirLimite };
