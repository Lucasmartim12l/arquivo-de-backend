const express = require('express');
const router = express.Router();
const controller = require('../controllers/energiaController');

router.post('/', controller.registrarLeitura);
router.get('/:carrinhoId', controller.buscarAtual);
router.get('/:carrinhoId/historico', controller.buscarHistorico);

module.exports = router;
