const express = require('express');
const router = express.Router();
const controller = require('../controllers/gpsController');

router.post('/', controller.registrarPosicao);
router.get('/:carrinhoId', controller.buscarAtual);
router.get('/:carrinhoId/historico', controller.buscarHistorico);

module.exports = router;
