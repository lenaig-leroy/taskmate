// Export des modèles et associations

const { sequelize } = require('../config/database');
const User = require('./User');
const Task = require('./Task');

// Un utilisateur possède plusieurs tâches
User.hasMany(Task, {
  foreignKey: 'user_id',
  as: 'tasks',
  onDelete: 'CASCADE',
});

// Une tâche appartient à un utilisateur
Task.belongsTo(User, {
  foreignKey: 'user_id',
  as: 'user',
});

// Fonction utilitaire pour synchroniser la BDD
const syncDatabase = async (force = false) => {
  try {
    await sequelize.sync({ force });
  } catch (error) {
    throw error;
  }
};

module.exports = {
  sequelize,
  User,
  Task,
  syncDatabase,
};
