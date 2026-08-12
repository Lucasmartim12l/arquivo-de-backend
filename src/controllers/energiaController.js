const energiaService = require('../services/energiaService');
const asyncHandler = require('../utils/asyncHandler');
const { ok, created, badRequest, notFound } = require('../utils/httpResponse');
const { validarCarrinhoId, validarEnergiaPayload } = require('../utils/validators');

const registrarLeitura = asyncHandler(async (req, res) => {
  const erro = validarEnergiaPayload(req.body);
  if (erro) return badRequest(res, erro);

  try {
    const leitura = await energiaService.registrarLeitura({
      carrinhoId: Number(req.body.carrinhoId),
      tensao: req.body.tensao,
      corrente: req.body.corrente,
      potencia: req.body.potencia,
      nivelBateria: req.body.nivelBateria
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

  const leitura = await energiaService.buscarUltimaLeitura(req.params.carrinhoId);
  return ok(res, leitura);
});

const buscarHistorico = asyncHandler(async (req, res) => {
  const erroId = validarCarrinhoId(req.params.carrinhoId);
  if (erroId) return badRequest(res, erroId);

  const historico = await energiaService.buscarHistorico(req.params.carrinhoId, req.query.limite);
  return ok(res, historico);
});

module.exports = { registrarLeitura, buscarAtual, buscarHistorico };
