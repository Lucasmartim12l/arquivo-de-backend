require('dotenv').config();
const express = require('express');
const cors = require('cors');

const routes = require('./routes');
const { errorMiddleware, notFoundMiddleware } = require('./middlewares/errorMiddleware');

const app = express();

/**
 * CORS: durante o desenvolvimento aceitamos a origem definida em
 * CORS_ORIGIN (.env). Em produção, restrinja essa variável às
 * origens reais do frontend/dashboard.
 */
const origensPermitidas = (process.env.CORS_ORIGIN || '*')
  .split(',')
  .map((origem) => origem.trim());

app.use(
  cors({
    origin: origensPermitidas.includes('*') ? true : origensPermitidas,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization']
  })
);

app.use(express.json());

app.get('/', (req, res) => {
  res.json({
    sucesso: true,
    mensagem: 'API do sistema de agricultura automatizada no ar.',
    versao: '1.0.0'
  });
});

app.use('/api', routes);

app.use(notFoundMiddleware);
app.use(errorMiddleware);

module.exports = app;
