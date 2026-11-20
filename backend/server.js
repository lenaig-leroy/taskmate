// TaskMate REST API

// Must run first: loads and checks the environment variables
require('./config/env').checkEnv();

const express = require('express');
const cors = require('cors');
const { testConnection } = require('./config/database');
const { syncDatabase } = require('./models');
const authRoutes = require('./routes/auth');
const taskRoutes = require('./routes/tasks');
const { errorHandler, notFoundHandler } = require('./middlewares/errorHandler');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get('/api', (req, res) => res.json({ message: 'TaskMate API' }));
app.get('/api/health', (req, res) => res.json({ status: 'OK' }));
app.use('/api/auth', authRoutes);
app.use('/api/tasks', taskRoutes);

// Must stay last: unknown routes, then centralized error handling
app.use(notFoundHandler);
app.use(errorHandler);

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
