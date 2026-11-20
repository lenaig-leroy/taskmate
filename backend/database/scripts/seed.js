// Initialisation BDD avec données de test
// Crée les tables si besoin. N'écrase PAS les données existantes.
// Usage: npm run db:seed

const { sequelize, User, syncDatabase } = require('../../models');
const { sampleUsers, insertSampleData } = require('./fixtures');

(async () => {
  try {
    await sequelize.authenticate();
    await syncDatabase(false); // Crée les tables manquantes, sans toucher aux données

    const alreadySeeded = await User.findOne({ where: { email: sampleUsers[0].email } });
    if (alreadySeeded) {
      console.log('Données de test déjà présentes, rien à faire');
      return;
    }

    const { users, tasks } = await insertSampleData();
    console.log(`Données insérées : ${users} utilisateurs et ${tasks} tâches`);
  } catch (error) {
    console.error('Erreur:', error.message);
    process.exitCode = 1;
  } finally {
    await sequelize.close();
  }
})();
