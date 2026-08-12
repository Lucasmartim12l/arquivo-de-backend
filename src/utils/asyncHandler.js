/**
 * Envolve funções assíncronas de controller para capturar erros
 * e repassá-los ao middleware global de tratamento de erros,
 * evitando try/catch repetido em cada controller.
 */
function asyncHandler(fn) {
  return function (req, res, next) {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

module.exports = asyncHandler;
