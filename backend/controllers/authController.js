// No try/catch needed: Express 5 forwards errors from async handlers to the errorHandler

const authService = require('../services/authService');

const toPublicUser = ({ id, username, email }) => ({ id, username, email });

// POST /api/auth/register
const register = async (req, res) => {
  const { username, email, password } = req.body;
  const user = await authService.createUser(username, email, password);

  res.status(201).json({
    message: 'Inscription réussie',
    user: toPublicUser(user),
    token: authService.generateToken(user),
  });
};

// POST /api/auth/login
const login = async (req, res) => {
  const { email, password } = req.body;
  const user = await authService.authenticateUser(email, password);
  if (!user) return res.status(401).json({ error: 'Email ou mot de passe incorrect' });

  res.json({
    message: 'Connexion réussie',
    user: toPublicUser(user),
    token: authService.generateToken(user),
  });
};

// GET /api/auth/profile
const getProfile = async (req, res) => {
  const user = await authService.findUserById(req.user.id);
  if (!user) return res.status(404).json({ error: 'Utilisateur non trouvé' });
  res.json({ user });
};

// PUT /api/auth/profile
const updateProfile = async (req, res) => {
  const { username, email } = req.body;
  const user = await authService.updateProfile(req.user.id, username, email);
  if (!user) return res.status(404).json({ error: 'Utilisateur non trouvé' });
  res.json({ message: 'Profil mis à jour avec succès', user });
};

// PUT /api/auth/change-password
const changePassword = async (req, res) => {
  const { oldPassword, newPassword } = req.body;
  const user = await authService.updatePassword(req.user.id, oldPassword, newPassword);

  // 400, not 401: the user is authenticated, only the input is wrong
  // (a 401 would trigger the automatic logout on the frontend)
  if (!user) return res.status(400).json({ error: 'Ancien mot de passe incorrect' });

  res.json({ message: 'Mot de passe modifié avec succès' });
};

module.exports = { register, login, getProfile, updateProfile, changePassword };
