// Modèle Sequelize User

const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const User = sequelize.define(
  'User',
  {
    // Identifiant unique de l'utilisateur
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    // Nom d'utilisateur (3-50 caractères, unique, obligatoire)
    username: {
      type: DataTypes.STRING(50),
      allowNull: false,
      unique: true,
      validate: {
        notEmpty: true,
        len: [3, 50],
      },
    },
    // Adresse email (format valide, unique, obligatoire)
    email: {
      type: DataTypes.STRING(100),
      allowNull: false,
      unique: true,
      validate: {
        isEmail: true,
        notEmpty: true,
      },
    },
    // Mot de passe haché avec bcrypt (6-255 caractères, obligatoire)
    password: {
      type: DataTypes.STRING(255),
      allowNull: false,
      validate: {
        notEmpty: true,
        len: [6, 255],
      },
    },
  },
  {
    tableName: 'users',
    timestamps: true, // Ajoute created_at et updated_at
    underscored: true, // Utilise snake_case (created_at au lieu de createdAt)
  }
);

// Garde-fou : le mot de passe haché n'est jamais inclus dans les réponses JSON de l'API
User.prototype.toJSON = function () {
  const values = { ...this.get() };
  delete values.password;
  return values;
};

module.exports = User;
