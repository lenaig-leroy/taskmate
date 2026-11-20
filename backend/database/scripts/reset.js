// Réinitialisation complète de la BDD : supprime et recrée les tables, puis insère les données de test
// Usage: npm run db:reset

const { sequelize, syncDatabase } = require('../../models');
const { insertSampleData } = require('./fixtures');

(async () => {
  try {
    await sequelize.authenticate();

    // force = true : supprime puis recrée les tables (et les types ENUM) d'après les modèles
    await syncDatabase(true);
    console.log('Base de données vidée');

    const { users, tasks } = await insertSampleData();
    console.log(`Données réinitialisées : ${users} utilisateurs et ${tasks} tâches`);
  } catch (error) {
    console.error('Erreur:', error.message);
    process.exitCode = 1;
  } finally {
    await sequelize.close();
  }
})();
