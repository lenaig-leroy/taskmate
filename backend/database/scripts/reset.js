// npm run db:reset
// Drops and recreates the tables (and ENUM types) from the models, then inserts the demo data.

const { sequelize, syncDatabase } = require('../../models');
const { insertSampleData } = require('./fixtures');

(async () => {
  try {
    await sequelize.authenticate();
    await syncDatabase(true);
    console.log('Database cleared');

    const { users, tasks } = await insertSampleData();
    console.log(`Database reset: ${users} users and ${tasks} tasks`);
  } catch (error) {
    console.error('Error:', error.message);
    process.exitCode = 1;
  } finally {
    await sequelize.close();
  }
})();
