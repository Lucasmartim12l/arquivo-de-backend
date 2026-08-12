const express = require('express');
const router = express.Router();
const controller = require('../controllers/umidadeController');

router.post('/', controller.registrarLeitura);
router.get('/:carrinhoId', controller.buscarAtual);
router.get('/:carrinhoId/historico', controller.buscarHistorico);
router.put('/:carrinhoId/limite', controller.definirLimite);

module.exports = router;
