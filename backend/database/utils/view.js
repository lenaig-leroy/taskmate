// npm run db:view
// Prints the users and tasks stored in the database.

const { sequelize, User, Task } = require('../../models');

const PRIORITY_LABELS = { high: '[HIGH]', medium: '[MED] ', low: '[LOW] ' };

(async () => {
  try {
    await sequelize.authenticate();

    const users = await User.findAll({ attributes: ['id', 'username', 'email'] });
    console.log('\nUsers:');
    for (const user of users) {
      console.log(`   ${user.id}. ${user.username} (${user.email})`);
    }

    const tasks = await Task.findAll({
      include: [{ model: User, as: 'user', attributes: ['username'] }],
    });
    console.log('\nTasks:');
    for (const task of tasks) {
      const status = task.status === 'done' ? '[DONE]' : '[TODO]';
      console.log(
        `   ${status} ${PRIORITY_LABELS[task.priority]} "${task.title}" - ${task.user.username}`
      );
    }

    console.log(`\nTotal: ${users.length} users, ${tasks.length} tasks\n`);
  } catch (error) {
    console.error('Error:', error.message);
    process.exitCode = 1;
  } finally {
    await sequelize.close();
  }
})();
