// No try/catch needed: Express 5 forwards errors from async handlers to the errorHandler

const authService = require('../services/authService');
const { ERRORS } = require('../errors');

const toPublicUser = ({ id, username, email }) => ({ id, username, email });

// POST /api/auth/register
const register = async (req, res) => {
  const { username, email, password } = req.body;
  const user = await authService.createUser(username, email, password);

  res.status(201).json({
    message: 'Account created',
    user: toPublicUser(user),
    token: authService.generateToken(user),
  });
};

// POST /api/auth/login
const login = async (req, res) => {
  const { email, password } = req.body;
  const user = await authService.authenticateUser(email, password);
  if (!user) return res.status(401).json({ error: ERRORS.INVALID_CREDENTIALS });

  res.json({
    message: 'Logged in',
    user: toPublicUser(user),
    token: authService.generateToken(user),
  });
};

// GET /api/auth/profile
const getProfile = async (req, res) => {
  const user = await authService.findUserById(req.user.id);
  if (!user) return res.status(404).json({ error: ERRORS.USER_NOT_FOUND });
  res.json({ user });
};

// PUT /api/auth/profile
const updateProfile = async (req, res) => {
  const { username, email } = req.body;
  const user = await authService.updateProfile(req.user.id, username, email);
  if (!user) return res.status(404).json({ error: ERRORS.USER_NOT_FOUND });
  res.json({ message: 'Profile updated', user });
};

// PUT /api/auth/change-password
const changePassword = async (req, res) => {
  const { oldPassword, newPassword } = req.body;
  const user = await authService.updatePassword(req.user.id, oldPassword, newPassword);

  // 400, not 401: the user is authenticated, only the input is wrong
  // (a 401 would trigger the automatic logout on the frontend)
  if (!user) return res.status(400).json({ error: ERRORS.WRONG_OLD_PASSWORD });

  res.json({ message: 'Password changed' });
};

module.exports = { register, login, getProfile, updateProfile, changePassword };
