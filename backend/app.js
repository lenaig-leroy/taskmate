// Express application, without starting the server: the tests import it directly

const express = require('express');
const cors = require('cors');
const authRoutes = require('./routes/auth');
const taskRoutes = require('./routes/tasks');
const { errorHandler, notFoundHandler } = require('./middlewares/errorHandler');

const app = express();

app.use(cors());
app.use(express.json());

app.get('/api', (req, res) => res.json({ message: 'TaskMate API' }));
app.get('/api/health', (req, res) => res.json({ status: 'OK' }));
app.use('/api/auth', authRoutes);
app.use('/api/tasks', taskRoutes);

// Must stay last: unknown routes, then centralized error handling
app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
