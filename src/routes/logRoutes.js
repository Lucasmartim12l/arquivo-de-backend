const express = require('express');
const router = express.Router();
const controller = require('../controllers/logController');

router.get('/:carrinhoId', controller.buscarPorCarrinho);

module.exports = router;
