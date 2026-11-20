// Modèle Sequelize Task

const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Task = sequelize.define(
  'Task',
  {
    // Identifiant unique de la tâche
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    // Clé étrangère vers l'utilisateur propriétaire
    user_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'users',
        key: 'id',
      },
    },
    // Titre de la tâche (1-100 caractères, obligatoire)
    title: {
      type: DataTypes.STRING(100),
      allowNull: false,
      validate: {
        notEmpty: true,
        len: [1, 100],
      },
    },
    // Description détaillée de la tâche (optionnelle)
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    // Statut de la tâche: 'à faire' ou 'faite'
    status: {
      type: DataTypes.ENUM('à faire', 'faite'),
      allowNull: false,
      defaultValue: 'à faire',
    },
    // Niveau de priorité: 'basse', 'moyenne' ou 'haute'
    priority: {
      type: DataTypes.ENUM('basse', 'moyenne', 'haute'),
      allowNull: false,
      defaultValue: 'moyenne',
    },
    // Date d'échéance (optionnelle, format YYYY-MM-DD)
    dueDate: {
      type: DataTypes.DATEONLY,
      allowNull: true,
    },
  },
  {
    tableName: 'tasks',
    timestamps: true, // Ajoute created_at et updated_at
    underscored: true, // Utilise snake_case (user_id au lieu de userId)
  }
);

module.exports = Task;
