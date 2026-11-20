require('./env'); // Also needed by the database scripts, which don't go through server.js
const { Sequelize } = require('sequelize');

const sequelize = new Sequelize(process.env.DB_NAME, process.env.DB_USER, process.env.DB_PASSWORD, {
  host: process.env.DB_HOST,
  port: process.env.DB_PORT || 5432,
  dialect: 'postgres',
  // SQL queries are only logged when DB_LOGGING=true (very verbose otherwise)
  logging: process.env.DB_LOGGING === 'true' ? console.log : false,
  pool: { max: 5, min: 0, acquire: 30000, idle: 10000 },
});

const testConnection = async () => {
  try {
    await sequelize.authenticate();
  } catch (error) {
    console.error('Database connection error:', error.message);
    process.exit(1);
  }
};

module.exports = { sequelize, testConnection };
