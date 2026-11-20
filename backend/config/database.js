// Configuration Sequelize PostgreSQL

require('./env'); // Charge .env (utile aussi pour les scripts BDD, qui ne passent pas par server.js)
const { Sequelize } = require('sequelize');

const sequelize = new Sequelize(process.env.DB_NAME, process.env.DB_USER, process.env.DB_PASSWORD, {
  host: process.env.DB_HOST,
  port: process.env.DB_PORT || 5432,
  dialect: 'postgres',
  logging: console.log,
  pool: {
    max: 5, // Maximum 5 connexions simultanées
    min: 0, // Minimum 0 connexion au repos
    acquire: 30000, // Timeout pour acquérir une connexion (30s)
    idle: 10000, // Timeout avant fermeture d'une connexion inactive (10s)
  },
});

// Teste la connexion BDD
const testConnection = async () => {
  try {
    await sequelize.authenticate();
  } catch (error) {
    console.error('Erreur de connexion à la base de données:', error.message);
    process.exit(1);
  }
};

module.exports = { sequelize, testConnection };
