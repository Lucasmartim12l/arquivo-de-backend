const gpsService = require('../services/gpsService');
const asyncHandler = require('../utils/asyncHandler');
const { ok, created, badRequest, notFound } = require('../utils/httpResponse');
const { validarCarrinhoId, validarLocalizacao } = require('../utils/validators');

const registrarPosicao = asyncHandler(async (req, res) => {
  const erro = validarLocalizacao(req.body);
  if (erro) return badRequest(res, erro);

  try {
    const posicao = await gpsService.registrarPosicao({
      carrinhoId: Number(req.body.carrinhoId),
      latitude: Number(req.body.latitude),
      longitude: Number(req.body.longitude)
    });
    return created(res, posicao);
  } catch (error) {
    if (error.message === 'CARRINHO_NAO_ENCONTRADO') return notFound(res, 'Carrinho não encontrado.');
    throw error;
  }
});

const buscarAtual = asyncHandler(async (req, res) => {
  const erroId = validarCarrinhoId(req.params.carrinhoId);
  if (erroId) return badRequest(res, erroId);

  const posicao = await gpsService.buscarUltimaPosicao(req.params.carrinhoId);
  return ok(res, posicao);
});

const buscarHistorico = asyncHandler(async (req, res) => {
  const erroId = validarCarrinhoId(req.params.carrinhoId);
  if (erroId) return badRequest(res, erroId);

  const historico = await gpsService.buscarHistorico(req.params.carrinhoId, req.query.limite);
  return ok(res, historico);
});

module.exports = { registrarPosicao, buscarAtual, buscarHistorico };
