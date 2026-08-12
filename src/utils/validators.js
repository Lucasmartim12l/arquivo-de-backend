/**
 * Funções simples de validação dos payloads recebidos pela API.
 * Retornam uma string de erro (ou null se válido), mantendo os
 * controllers limpos e as regras de validação centralizadas.
 */

function isNumber(value) {
  return typeof value === 'number' && !Number.isNaN(value);
}

function validarCarrinhoId(carrinhoId) {
  const id = Number(carrinhoId);
  if (!Number.isInteger(id) || id <= 0) {
    return 'carrinhoId deve ser um número inteiro positivo.';
  }
  return null;
}

function validarCarrinhoPayload(body, { parcial = false } = {}) {
  const { nome, umidadeMinima, status } = body;

  if (!parcial && (!nome || typeof nome !== 'string' || nome.trim().length === 0)) {
    return 'O campo "nome" é obrigatório e deve ser uma string não vazia.';
  }
  if (nome !== undefined && (typeof nome !== 'string' || nome.trim().length === 0)) {
    return 'O campo "nome" deve ser uma string não vazia.';
  }
  if (umidadeMinima !== undefined && !isNumber(Number(umidadeMinima))) {
    return 'O campo "umidadeMinima" deve ser numérico.';
  }
  if (status !== undefined && !['ativo', 'inativo', 'manutencao'].includes(status)) {
    return 'O campo "status" deve ser "ativo", "inativo" ou "manutencao".';
  }
  return null;
}

function validarLeituraUmidade(body) {
  const { carrinhoId, umidade } = body;
  const erroId = validarCarrinhoId(carrinhoId);
  if (erroId) return erroId;
  if (umidade === undefined || !isNumber(Number(umidade))) {
    return 'O campo "umidade" é obrigatório e deve ser numérico.';
  }
  if (Number(umidade) < 0 || Number(umidade) > 100) {
    return 'O campo "umidade" deve estar entre 0 e 100.';
  }
  return null;
}

function validarLocalizacao(body) {
  const { carrinhoId, latitude, longitude } = body;
  const erroId = validarCarrinhoId(carrinhoId);
  if (erroId) return erroId;
  if (latitude === undefined || !isNumber(Number(latitude))) {
    return 'O campo "latitude" é obrigatório e deve ser numérico.';
  }
  if (longitude === undefined || !isNumber(Number(longitude))) {
    return 'O campo "longitude" é obrigatório e deve ser numérico.';
  }
  return null;
}

function validarLeituraCor(body) {
  const { carrinhoId, cor } = body;
  const erroId = validarCarrinhoId(carrinhoId);
  if (erroId) return erroId;
  if (!cor || typeof cor !== 'string' || cor.trim().length === 0) {
    return 'O campo "cor" é obrigatório e deve ser uma string não vazia.';
  }
  return null;
}

function validarDispenserPayload(body) {
  const { carrinhoId } = body;
  const erroId = validarCarrinhoId(carrinhoId);
  if (erroId) return erroId;
  if (body.quantidade !== undefined && !isNumber(Number(body.quantidade))) {
    return 'O campo "quantidade" deve ser numérico.';
  }
  if (body.duracaoSegundos !== undefined && !isNumber(Number(body.duracaoSegundos))) {
    return 'O campo "duracaoSegundos" deve ser numérico.';
  }
  return null;
}

function validarEnergiaPayload(body) {
  const { carrinhoId } = body;
  const erroId = validarCarrinhoId(carrinhoId);
  if (erroId) return erroId;
  const camposNumericos = ['tensao', 'corrente', 'potencia', 'nivelBateria'];
  for (const campo of camposNumericos) {
    if (body[campo] !== undefined && !isNumber(Number(body[campo]))) {
      return `O campo "${campo}" deve ser numérico.`;
    }
  }
  return null;
}

module.exports = {
  validarCarrinhoId,
  validarCarrinhoPayload,
  validarLeituraUmidade,
  validarLocalizacao,
  validarLeituraCor,
  validarDispenserPayload,
  validarEnergiaPayload
};
