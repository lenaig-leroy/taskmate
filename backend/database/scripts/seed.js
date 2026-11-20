// Initialisation BDD avec données de test
// N'écrase PAS les données existantes
// Usage: npm run db:seed

const { sequelize, Task } = require('../../models');
const authService = require('../../services/authService');
const { sampleTasks } = require('./fixtures');

(async () => {
  try {
    await sequelize.authenticate();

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

    console.log('Données insérées');
  } catch (error) {
    // Gestion des doublons (email unique)
    if (error.name === 'SequelizeUniqueConstraintError') {
      console.log('Données déjà existantes');
    } else {
      console.error('Erreur:', error.message);
    }
  } finally {
    await sequelize.close();
  }
})();
