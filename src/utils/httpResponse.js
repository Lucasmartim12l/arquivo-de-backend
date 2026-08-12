/**
 * Padroniza as respostas JSON da API (sucesso e erro).
 */
function ok(res, data, status = 200) {
  return res.status(status).json({ sucesso: true, dados: data });
}

function created(res, data) {
  return ok(res, data, 201);
}

function badRequest(res, mensagem, detalhes = null) {
  return res.status(400).json({ sucesso: false, erro: mensagem, detalhes });
}

function notFound(res, mensagem = 'Recurso não encontrado') {
  return res.status(404).json({ sucesso: false, erro: mensagem });
}

function serverError(res, mensagem = 'Erro interno do servidor') {
  return res.status(500).json({ sucesso: false, erro: mensagem });
}

module.exports = { ok, created, badRequest, notFound, serverError };
