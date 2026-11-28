require('./env'); // The database scripts use this file without going through server.js
const { Sequelize } = require('sequelize');

const options = {
  dialect: 'postgres',
  logging: process.env.DB_LOGGING === 'true' ? console.log : false,
  pool: { max: 5, min: 0, acquire: 30000, idle: 10000 },
};

// Hosted database: one URL, and an encrypted connection (required by Neon)
const sequelize = process.env.DATABASE_URL
  ? new Sequelize(process.env.DATABASE_URL, {
      ...options,
      dialectOptions: { ssl: { require: true } },
    })
  : new Sequelize(process.env.DB_NAME, process.env.DB_USER, process.env.DB_PASSWORD, {
      ...options,
      host: process.env.DB_HOST,
      port: process.env.DB_PORT || 5432,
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
