const express = require('express');
const router = express.Router();
const controller = require('../controllers/dispenserController');

router.post('/', controller.acionar);
router.get('/:carrinhoId', controller.buscarAtual);
router.get('/:carrinhoId/historico', controller.buscarHistorico);
router.post('/:carrinhoId/acionar', controller.acionarPorParam);

module.exports = router;
