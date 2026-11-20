// Création de la base PostgreSQL
// Usage: npm run db:setup

require('../../config/env'); // Charge .env
const { Client } = require('pg');

(async () => {
  // Connexion à la base système PostgreSQL
  const client = new Client({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT || 5432,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: 'postgres',
  });

  try {
    await client.connect();

    // Vérification existence de la base
    const { rows } = await client.query('SELECT 1 FROM pg_database WHERE datname = $1', [
      process.env.DB_NAME,
    ]);

    // Création si elle n'existe pas
    if (rows.length === 0) {
      await client.query(`CREATE DATABASE ${process.env.DB_NAME}`);
      console.log('Base de données créée');
    } else {
      console.log('Base de données déjà existante');
    }

    await client.end();
  } catch (error) {
    console.error('Erreur lors de la création de la base de données:', error.message);
    process.exit(1);
  }
})();
