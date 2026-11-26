// Creates the PostgreSQL database named by DB_NAME if it doesn't exist yet.
// Used by "npm run db:setup" and by the tests (test database).

require('../../config/env');
const { Client } = require('pg');

// Returns true if the database was created, false if it already existed
const createDatabaseIfMissing = async () => {
  // Connects to the default "postgres" database, since ours may not exist yet
  const client = new Client({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT || 5432,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: 'postgres',
  });

  await client.connect();
  try {
    const name = process.env.DB_NAME;
    const { rows } = await client.query('SELECT 1 FROM pg_database WHERE datname = $1', [name]);
    if (rows.length > 0) return false;

    // CREATE DATABASE does not accept query parameters: the name is quoted as an identifier
    await client.query(`CREATE DATABASE "${name.replaceAll('"', '""')}"`);
    return true;
  } finally {
    await client.end();
  }
};

module.exports = { createDatabaseIfMissing };
