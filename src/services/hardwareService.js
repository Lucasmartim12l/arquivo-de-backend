/**
 * Camada de abstração de hardware.
 *
 * O backend NÃO assume controle direto de GPIO, Arduino ou ESP32.
 * Estas funções representam os comandos que o sistema físico deveria
 * executar. Hoje elas funcionam como simulação (mock) e apenas logam
 * a ação — no futuro, a implementação interna pode ser substituída
 * por chamadas HTTP, MQTT, serial, etc. para o hardware real, SEM
 * precisar alterar controllers ou rotas que dependem deste serviço.
 */

async function ligarBomba(carrinhoId) {
  console.log(`[hardware] (mock) Ligando bomba de água do carrinho ${carrinhoId}`);
  // TODO: integração real (ex.: MQTT publish 'bomba/ligar', chamada HTTP ao ESP32, etc.)
  return { sucesso: true, comando: 'ligarBomba', carrinhoId };
}

async function desligarBomba(carrinhoId) {
  console.log(`[hardware] (mock) Desligando bomba de água do carrinho ${carrinhoId}`);
  return { sucesso: true, comando: 'desligarBomba', carrinhoId };
}

async function abrirDispenser(carrinhoId) {
  console.log(`[hardware] (mock) Abrindo dispenser (micro servo) do carrinho ${carrinhoId}`);
  return { sucesso: true, comando: 'abrirDispenser', carrinhoId };
}

async function fecharDispenser(carrinhoId) {
  console.log(`[hardware] (mock) Fechando dispenser (micro servo) do carrinho ${carrinhoId}`);
  return { sucesso: true, comando: 'fecharDispenser', carrinhoId };
}

async function obterLocalizacao(carrinhoId) {
  console.log(`[hardware] (mock) Solicitando localização GPS do carrinho ${carrinhoId}`);
  // Em uma integração real, aqui se consultaria o módulo GPS físico.
  return null;
}

module.exports = {
  ligarBomba,
  desligarBomba,
  abrirDispenser,
  fecharDispenser,
  obterLocalizacao
};
