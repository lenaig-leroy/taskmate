require('./config/env').checkEnv();

const app = require('./app');
const { testConnection } = require('./config/database');
const { syncDatabase } = require('./models');

const PORT = process.env.PORT || 3000;

(async () => {
  try {
    await testConnection();
    await syncDatabase(false);
    app.listen(PORT, () => console.log(`Server: http://localhost:${PORT}`));
  } catch (error) {
    console.error('Server startup error:', error.message);
    process.exit(1);
  }
})();
