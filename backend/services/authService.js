const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { User } = require('../models');
const { ERRORS, httpError } = require('../errors');

const BCRYPT_ROUNDS = 10;
const TOKEN_LIFETIME = '7d';

class AuthService {
  generateToken(user) {
    return jwt.sign(
      { id: user.id, username: user.username, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: TOKEN_LIFETIME }
    );
  }

  async createUser(username, email, password) {
    await this.assertAvailable(username, email);
    const hashedPassword = await bcrypt.hash(password, BCRYPT_ROUNDS);
    return User.create({ username, email, password: hashedPassword });
  }

  // Throws a 409 if the email or username belongs to another account
  async assertAvailable(username, email, currentUserId = null) {
    const takenByAnotherUser = async (where) => {
      const user = await User.findOne({ where });
      return user && user.id !== currentUserId;
    };

    if (await takenByAnotherUser({ email })) throw httpError(409, ERRORS.EMAIL_TAKEN);
    if (await takenByAnotherUser({ username })) throw httpError(409, ERRORS.USERNAME_TAKEN);
  }

  async findUserById(id) {
    return User.findByPk(id, { attributes: { exclude: ['password'] } });
  }

  // Returns the user, or null if the email or password is wrong
  async authenticateUser(email, password) {
    const user = await User.findOne({ where: { email } });
    if (!user || !(await bcrypt.compare(password, user.password))) return null;
    return user;
  }

  // Returns null if the old password is wrong
  async updatePassword(userId, oldPassword, newPassword) {
    const user = await User.findByPk(userId);
    if (!user || !(await bcrypt.compare(oldPassword, user.password))) return null;

    await user.update({ password: await bcrypt.hash(newPassword, BCRYPT_ROUNDS) });
    return user;
  }

  async updateProfile(userId, username, email) {
    const user = await User.findByPk(userId);
    if (!user) return null;

    await this.assertAvailable(username, email, userId);
    await user.update({ username, email });
    return { id: user.id, username: user.username, email: user.email };
  }
}

module.exports = new AuthService();
