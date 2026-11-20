// Service d'authentification et gestion des utilisateurs (Singleton)

const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { User } = require('../models');

class AuthService {
  // Génère un token JWT
  generateToken(user) {
    return jwt.sign(
      { id: user.id, username: user.username, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );
  }

  // Hash un mot de passe avec bcrypt
  async hashPassword(password) {
    return bcrypt.hash(password, 10);
  }

  // Vérifie si un mot de passe correspond au hash
  async verifyPassword(plainPassword, hashedPassword) {
    return bcrypt.compare(plainPassword, hashedPassword);
  }

  // Crée un nouvel utilisateur avec mot de passe hashé
  async createUser(username, email, password) {
    const hashedPassword = await this.hashPassword(password);
    return User.create({ username, email, password: hashedPassword });
  }

  // Recherche un utilisateur par email
  async findUserByEmail(email) {
    return User.findOne({ where: { email } });
  }

  // Recherche un utilisateur par ID avec ses tâches associées (cascade)
  async findUserById(id) {
    return User.findByPk(id, {
      attributes: { exclude: ['password'] },
      include: [{ association: 'tasks' }],
    });
  }

  // Authentifie un utilisateur par email et mot de passe
  async authenticateUser(email, password) {
    const user = await this.findUserByEmail(email);
    if (!user || !(await this.verifyPassword(password, user.password))) return null;
    return user;
  }

  // Change le mot de passe (vérifie l'ancien avant)
  async updatePassword(userId, oldPassword, newPassword) {
    const user = await User.findByPk(userId);
    if (!user) return null;

    const isValid = await this.verifyPassword(oldPassword, user.password);
    if (!isValid) return null;

    const hashedPassword = await this.hashPassword(newPassword);
    await user.update({ password: hashedPassword });
    return user;
  }

  // Met à jour le profil (username, email)
  async updateProfile(userId, username, email) {
    const user = await User.findByPk(userId);
    if (!user) return null;

    const existingUser = await User.findOne({ where: { email } });
    if (existingUser && existingUser.id !== userId) {
      throw new Error('Email déjà utilisé');
    }

    await user.update({ username, email });
    return { id: user.id, username: user.username, email: user.email };
  }
}

module.exports = new AuthService();
