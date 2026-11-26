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

// keep these two last
app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
