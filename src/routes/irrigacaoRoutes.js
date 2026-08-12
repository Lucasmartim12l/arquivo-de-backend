const express = require('express');
const router = express.Router();
const controller = require('../controllers/irrigacaoController');

router.post('/', controller.iniciar);
router.get('/:carrinhoId', controller.buscarAtual);
router.get('/:carrinhoId/historico', controller.buscarHistorico);
router.post('/:carrinhoId/iniciar', controller.iniciarPorParam);
router.post('/:carrinhoId/parar', controller.parar);

module.exports = router;
