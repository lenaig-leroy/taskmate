// npm run db:setup
// Creates the PostgreSQL database if it doesn't exist yet.

const { createDatabaseIfMissing } = require('../utils/createDatabase');

(async () => {
  try {
    const created = await createDatabaseIfMissing();
    console.log(`Database "${process.env.DB_NAME}" ${created ? 'created' : 'already exists'}`);
  } catch (error) {
    console.error('Error while creating the database:', error.message);
    process.exitCode = 1;
  }
})();
