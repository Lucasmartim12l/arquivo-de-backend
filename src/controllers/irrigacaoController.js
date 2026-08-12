const irrigacaoService = require('../services/irrigacaoService');
const asyncHandler = require('../utils/asyncHandler');
const { ok, created, badRequest, notFound } = require('../utils/httpResponse');
const { validarCarrinhoId } = require('../utils/validators');

const iniciar = asyncHandler(async (req, res) => {
  const erroId = validarCarrinhoId(req.body.carrinhoId);
  if (erroId) return badRequest(res, erroId);

  try {
    const irrigacao = await irrigacaoService.iniciarIrrigacao({
      carrinhoId: Number(req.body.carrinhoId),
      origem: 'manual'
    });
    return created(res, irrigacao);
  } catch (error) {
    if (error.message === 'CARRINHO_NAO_ENCONTRADO') return notFound(res, 'Carrinho não encontrado.');
    throw error;
  }
});

const iniciarPorParam = asyncHandler(async (req, res) => {
  const erroId = validarCarrinhoId(req.params.carrinhoId);
  if (erroId) return badRequest(res, erroId);

  try {
    const irrigacao = await irrigacaoService.iniciarIrrigacao({
      carrinhoId: Number(req.params.carrinhoId),
      origem: 'manual'
    });
    return created(res, irrigacao);
  } catch (error) {
    if (error.message === 'CARRINHO_NAO_ENCONTRADO') return notFound(res, 'Carrinho não encontrado.');
    throw error;
  }
});

const parar = asyncHandler(async (req, res) => {
  const erroId = validarCarrinhoId(req.params.carrinhoId);
  if (erroId) return badRequest(res, erroId);

  const irrigacao = await irrigacaoService.pararIrrigacao(req.params.carrinhoId);
  if (!irrigacao) return notFound(res, 'Não há irrigação em andamento para este carrinho.');
  return ok(res, irrigacao);
});

const buscarAtual = asyncHandler(async (req, res) => {
  const erroId = validarCarrinhoId(req.params.carrinhoId);
  if (erroId) return badRequest(res, erroId);

  const irrigacao = await irrigacaoService.buscarIrrigacaoAtual(req.params.carrinhoId);
  return ok(res, irrigacao);
});

const buscarHistorico = asyncHandler(async (req, res) => {
  const erroId = validarCarrinhoId(req.params.carrinhoId);
  if (erroId) return badRequest(res, erroId);

  const historico = await irrigacaoService.buscarHistorico(req.params.carrinhoId, req.query.limite);
  return ok(res, historico);
});

module.exports = { iniciar, iniciarPorParam, parar, buscarAtual, buscarHistorico };
