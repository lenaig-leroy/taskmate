// npm run db:seed
// Creates the missing tables and inserts the demo data. Never overwrites existing data.

const { sequelize, User, syncDatabase } = require('../../models');
const { sampleUsers, insertSampleData } = require('./fixtures');

(async () => {
  try {
    await sequelize.authenticate();
    await syncDatabase(false);

    const alreadySeeded = await User.findOne({ where: { email: sampleUsers[0].email } });
    if (alreadySeeded) {
      console.log('Demo data already present, nothing to do');
      return;
    }

    const { users, tasks } = await insertSampleData();
    console.log(`Demo data inserted: ${users} users and ${tasks} tasks`);
  } catch (error) {
    console.error('Error:', error.message);
    process.exitCode = 1;
  } finally {
    await sequelize.close();
  }
})();
