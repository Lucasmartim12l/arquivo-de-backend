/**
 * Middleware global de tratamento de erros.
 * Qualquer erro não tratado nos controllers (via asyncHandler)
 * chega até aqui, é logado no console e retornado em formato
 * JSON padronizado, sem expor detalhes sensíveis ao cliente.
 */
function errorMiddleware(err, req, res, next) {
  console.error(`[erro] ${req.method} ${req.originalUrl} ->`, err);

  const status = err.status || 500;
  const mensagem = status === 500 ? 'Erro interno do servidor' : err.message;

  res.status(status).json({
    sucesso: false,
    erro: mensagem
  });
}

function notFoundMiddleware(req, res) {
  res.status(404).json({
    sucesso: false,
    erro: `Rota não encontrada: ${req.method} ${req.originalUrl}`
  });
}

module.exports = { errorMiddleware, notFoundMiddleware };
