require('./env'); // The database scripts use this file without going through server.js
const { Sequelize } = require('sequelize');

const sequelize = new Sequelize(process.env.DB_NAME, process.env.DB_USER, process.env.DB_PASSWORD, {
  host: process.env.DB_HOST,
  port: process.env.DB_PORT || 5432,
  dialect: 'postgres',
  logging: process.env.DB_LOGGING === 'true' ? console.log : false, // SQL logs are very verbose
  // Up to 5 open connections, reused between requests (times in ms)
  pool: { max: 5, min: 0, acquire: 30000, idle: 10000 },
});

// Called at startup: better to stop right away than to run without a database
const testConnection = async () => {
  try {
    await sequelize.authenticate();
  } catch (error) {
    console.error('Database connection error:', error.message);
    process.exit(1);
  }
};

module.exports = { sequelize, testConnection };
