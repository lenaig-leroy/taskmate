// TaskMate REST API: connects to the database, then starts the server

// Must run first: loads and checks the environment variables
require('./config/env').checkEnv();

const app = require('./app');
const { testConnection } = require('./config/database');
const { syncDatabase } = require('./models');

const PORT = process.env.PORT || 3000;

(async () => {
  try {
    await testConnection();
    await syncDatabase(false); // Creates missing tables, keeps existing data
    app.listen(PORT, () => console.log(`Server: http://localhost:${PORT}`));
  } catch (error) {
    console.error('Server startup error:', error.message);
    process.exit(1);
  }
})();
