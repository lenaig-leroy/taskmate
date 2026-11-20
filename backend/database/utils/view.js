// Visualisation BDD

const { sequelize, User, Task } = require('../../models');

// Récupère et affiche users/tasks
async function viewData() {
  try {
    await sequelize.authenticate();

    // Récupération de tous les utilisateurs
    const users = await User.findAll({
      attributes: ['id', 'username', 'email'],
    });

    console.log('\nUtilisateurs dans la base :');
    users.forEach((user) => {
      console.log(`   ${user.id}. ${user.username} (${user.email})`);
    });

    // Récupération de toutes les tâches avec leurs propriétaires
    const tasks = await Task.findAll({
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['username'],
        },
      ],
    });

    console.log('\nTâches dans la base :');
    tasks.forEach((task) => {
      // Formatage du statut et de la priorité
      const status = task.status === 'à faire' ? '[TODO]' : '[DONE]';
      const priority =
        task.priority === 'haute' ? '[HIGH]' : task.priority === 'moyenne' ? '[MED]' : '[LOW]';
      console.log(`   ${status} ${priority} "${task.title}" - ${task.user.username}`);
    });

    console.log(`\nTotal : ${users.length} utilisateurs, ${tasks.length} tâches\n`);
  } catch (error) {
    console.error('Erreur:', error.message);
  } finally {
    await sequelize.close();
  }
}

viewData();
