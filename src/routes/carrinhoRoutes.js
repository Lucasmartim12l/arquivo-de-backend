const express = require('express');
const router = express.Router();
const controller = require('../controllers/carrinhoController');

router.get('/', controller.listar);
router.get('/:id', controller.buscarPorId);
router.get('/:id/status', controller.statusCompleto);
router.post('/', controller.criar);
router.put('/:id', controller.atualizar);
router.patch('/:id/status', controller.atualizarStatus);
router.delete('/:id', controller.remover);

module.exports = router;
