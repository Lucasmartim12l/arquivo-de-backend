const carrinhoService = require('../services/carrinhoService');
const asyncHandler = require('../utils/asyncHandler');
const { ok, created, badRequest, notFound } = require('../utils/httpResponse');
const { validarCarrinhoId, validarCarrinhoPayload } = require('../utils/validators');

const listar = asyncHandler(async (req, res) => {
  const carrinhos = await carrinhoService.listarCarrinhos();
  return ok(res, carrinhos);
});

const buscarPorId = asyncHandler(async (req, res) => {
  const erroId = validarCarrinhoId(req.params.id);
  if (erroId) return badRequest(res, erroId);

  const carrinho = await carrinhoService.buscarCarrinho(req.params.id);
  if (!carrinho) return notFound(res, 'Carrinho não encontrado.');
  return ok(res, carrinho);
});

const criar = asyncHandler(async (req, res) => {
  const erro = validarCarrinhoPayload(req.body);
  if (erro) return badRequest(res, erro);

  const carrinho = await carrinhoService.criarCarrinho({
    nome: req.body.nome,
    descricao: req.body.descricao,
    umidadeMinima: req.body.umidadeMinima
  });
  return created(res, carrinho);
});

const atualizar = asyncHandler(async (req, res) => {
  const erroId = validarCarrinhoId(req.params.id);
  if (erroId) return badRequest(res, erroId);

  const erro = validarCarrinhoPayload(req.body, { parcial: true });
  if (erro) return badRequest(res, erro);

  const carrinho = await carrinhoService.atualizarCarrinho(req.params.id, req.body);
  if (!carrinho) return notFound(res, 'Carrinho não encontrado.');
  return ok(res, carrinho);
});

const atualizarStatus = asyncHandler(async (req, res) => {
  const erroId = validarCarrinhoId(req.params.id);
  if (erroId) return badRequest(res, erroId);

  const { status } = req.body;
  if (!['ativo', 'inativo', 'manutencao'].includes(status)) {
    return badRequest(res, 'O campo "status" deve ser "ativo", "inativo" ou "manutencao".');
  }

  const carrinho = await carrinhoService.atualizarStatusCarrinho(req.params.id, status);
  if (!carrinho) return notFound(res, 'Carrinho não encontrado.');
  return ok(res, carrinho);
});

const remover = asyncHandler(async (req, res) => {
  const erroId = validarCarrinhoId(req.params.id);
  if (erroId) return badRequest(res, erroId);

  const removido = await carrinhoService.removerCarrinho(req.params.id);
  if (!removido) return notFound(res, 'Carrinho não encontrado.');
  return ok(res, { removido: true });
});

const statusCompleto = asyncHandler(async (req, res) => {
  const erroId = validarCarrinhoId(req.params.id);
  if (erroId) return badRequest(res, erroId);

  const status = await carrinhoService.obterStatusCompleto(req.params.id);
  if (!status) return notFound(res, 'Carrinho não encontrado.');
  return ok(res, status);
});

module.exports = { listar, buscarPorId, criar, atualizar, atualizarStatus, remover, statusCompleto };
