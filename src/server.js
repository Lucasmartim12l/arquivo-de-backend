const app = require('./app');
const { testConnection } = require('./config/database');

const PORT = process.env.PORT || 3000;

async function iniciar() {
  try {
    await testConnection();
    app.listen(PORT, () => {
      console.log(`[server] API rodando em http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('[server] Não foi possível iniciar o servidor:', error.message);
    process.exit(1);
  }
}

iniciar();
