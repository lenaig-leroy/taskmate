// Réinitialisation complète de la BDD
// Usage: npm run db:reset

const { sequelize, Task, User } = require('../../models');
const authService = require('../../services/authService');
const { sampleTasks } = require('./fixtures');

(async () => {
  try {
    await sequelize.authenticate();

    // Suppression de toutes les tâches et utilisateurs
    await Task.destroy({ where: {}, truncate: true, cascade: true });
    await User.destroy({ where: {}, truncate: true, cascade: true });

    console.log('Base de données vidée');

    // Création de 2 users (alice/bob, mdp: secret)
    const user1 = await authService.createUser('alice', 'alice@example.com', 'secret');
    const user2 = await authService.createUser('bob', 'bob@example.com', 'secret');

    // Association des tâches aux utilisateurs
    const tasksWithUsers = [
      { userId: user1.id, ...sampleTasks[0] },
      { userId: user1.id, ...sampleTasks[1] },
      { userId: user1.id, ...sampleTasks[2] },
      { userId: user2.id, ...sampleTasks[3] },
      { userId: user2.id, ...sampleTasks[4] },
    ];

    await Task.bulkCreate(tasksWithUsers);

    console.log('Données réinitialisées avec succès');
    console.log('2 utilisateurs et 5 tâches créés');
  } catch (error) {
    console.error('Erreur:', error.message);
  } finally {
    await sequelize.close();
  }
})();
