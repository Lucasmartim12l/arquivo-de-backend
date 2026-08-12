const dispenserService = require('../services/dispenserService');
const asyncHandler = require('../utils/asyncHandler');
const { ok, created, badRequest, notFound } = require('../utils/httpResponse');
const { validarCarrinhoId, validarDispenserPayload } = require('../utils/validators');

const acionar = asyncHandler(async (req, res) => {
  const erro = validarDispenserPayload(req.body);
  if (erro) return badRequest(res, erro);

  try {
    const acionamento = await dispenserService.acionarDispenser({
      carrinhoId: Number(req.body.carrinhoId),
      substancia: req.body.substancia,
      quantidade: req.body.quantidade,
      duracaoSegundos: req.body.duracaoSegundos,
      origem: 'manual'
    });
    return created(res, acionamento);
  } catch (error) {
    if (error.message === 'CARRINHO_NAO_ENCONTRADO') return notFound(res, 'Carrinho não encontrado.');
    throw error;
  }
});

const acionarPorParam = asyncHandler(async (req, res) => {
  const erroId = validarCarrinhoId(req.params.carrinhoId);
  if (erroId) return badRequest(res, erroId);

  try {
    const acionamento = await dispenserService.acionarDispenser({
      carrinhoId: Number(req.params.carrinhoId),
      substancia: req.body.substancia,
      quantidade: req.body.quantidade,
      duracaoSegundos: req.body.duracaoSegundos,
      origem: req.body.origem || 'manual'
    });
    return created(res, acionamento);
  } catch (error) {
    if (error.message === 'CARRINHO_NAO_ENCONTRADO') return notFound(res, 'Carrinho não encontrado.');
    throw error;
  }
});

const buscarAtual = asyncHandler(async (req, res) => {
  const erroId = validarCarrinhoId(req.params.carrinhoId);
  if (erroId) return badRequest(res, erroId);

  const ultimo = await dispenserService.buscarUltimoAcionamento(req.params.carrinhoId);
  return ok(res, ultimo);
});

const buscarHistorico = asyncHandler(async (req, res) => {
  const erroId = validarCarrinhoId(req.params.carrinhoId);
  if (erroId) return badRequest(res, erroId);

  const historico = await dispenserService.buscarHistorico(req.params.carrinhoId, req.query.limite);
  return ok(res, historico);
});

module.exports = { acionar, acionarPorParam, buscarAtual, buscarHistorico };
