// npm run db:setup
// Creates the PostgreSQL database if it doesn't exist yet.

require('../../config/env');
const { Client } = require('pg');

(async () => {
  // Connects to the default "postgres" database, since ours may not exist yet
  const client = new Client({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT || 5432,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: 'postgres',
  });

  try {
    await client.connect();

    const { rows } = await client.query('SELECT 1 FROM pg_database WHERE datname = $1', [
      process.env.DB_NAME,
    ]);

    if (rows.length === 0) {
      // CREATE DATABASE does not accept query parameters: the name is quoted as an identifier
      await client.query(`CREATE DATABASE "${process.env.DB_NAME.replaceAll('"', '""')}"`);
      console.log('Database created');
    } else {
      console.log('Database already exists');
    }
  } catch (error) {
    console.error('Error while creating the database:', error.message);
    process.exitCode = 1;
  } finally {
    await client.end();
  }
})();
