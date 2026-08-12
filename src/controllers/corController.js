const corService = require('../services/corService');
const asyncHandler = require('../utils/asyncHandler');
const { ok, created, badRequest, notFound } = require('../utils/httpResponse');
const { validarCarrinhoId, validarLeituraCor } = require('../utils/validators');

const registrarLeitura = asyncHandler(async (req, res) => {
  const erro = validarLeituraCor(req.body);
  if (erro) return badRequest(res, erro);

  try {
    const leitura = await corService.registrarLeitura({
      carrinhoId: Number(req.body.carrinhoId),
      cor: req.body.cor,
      valorBruto: req.body.valorBruto
    });
    return created(res, leitura);
  } catch (error) {
    if (error.message === 'CARRINHO_NAO_ENCONTRADO') return notFound(res, 'Carrinho não encontrado.');
    throw error;
  }
});

const buscarAtual = asyncHandler(async (req, res) => {
  const erroId = validarCarrinhoId(req.params.carrinhoId);
  if (erroId) return badRequest(res, erroId);

  const leitura = await corService.buscarUltimaLeitura(req.params.carrinhoId);
  return ok(res, leitura);
});

const buscarHistorico = asyncHandler(async (req, res) => {
  const erroId = validarCarrinhoId(req.params.carrinhoId);
  if (erroId) return badRequest(res, erroId);

  const historico = await corService.buscarHistorico(req.params.carrinhoId, req.query.limite);
  return ok(res, historico);
});

module.exports = { registrarLeitura, buscarAtual, buscarHistorico };
