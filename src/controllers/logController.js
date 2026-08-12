const logRepository = require('../repositories/logRepository');
const asyncHandler = require('../utils/asyncHandler');
const { ok, badRequest } = require('../utils/httpResponse');
const { validarCarrinhoId } = require('../utils/validators');

const buscarPorCarrinho = asyncHandler(async (req, res) => {
  const erroId = validarCarrinhoId(req.params.carrinhoId);
  if (erroId) return badRequest(res, erroId);

  const logs = await logRepository.buscarPorCarrinho(req.params.carrinhoId, req.query.limite);
  return ok(res, logs);
});

module.exports = { buscarPorCarrinho };
