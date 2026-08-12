const express = require('express');
const router = express.Router();

router.use('/carrinhos', require('./carrinhoRoutes'));
router.use('/umidade', require('./umidadeRoutes'));
router.use('/irrigacao', require('./irrigacaoRoutes'));
router.use('/dispenser', require('./dispenserRoutes'));
router.use('/gps', require('./gpsRoutes'));
router.use('/cor', require('./corRoutes'));
router.use('/energia', require('./energiaRoutes'));
router.use('/logs', require('./logRoutes'));

module.exports = router;
