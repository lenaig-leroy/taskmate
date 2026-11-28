const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const authRoutes = require('./routes/auth');
const taskRoutes = require('./routes/tasks');
const { errorHandler, notFoundHandler } = require('./middlewares/errorHandler');

const app = express();

// Online, the API runs behind the host's proxy: needed to see each visitor's real IP address
if (process.env.NODE_ENV === 'production') app.set('trust proxy', 1);

app.use(helmet());
// Only the app's own address may call the API (any address when CORS_ORIGIN is not set)
app.use(cors({ origin: process.env.CORS_ORIGIN || true }));
app.use(express.json());

app.get('/api', (req, res) => res.json({ message: 'TaskMate API' }));
app.get('/api/health', (req, res) => res.json({ status: 'OK' }));
app.use('/api/auth', authRoutes);
app.use('/api/tasks', taskRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
