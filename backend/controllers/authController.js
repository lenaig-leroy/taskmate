// Controllers pour l'authentification (délègue au service)

const authService = require('../services/authService');

// POST /api/auth/register
const register = async (req, res, next) => {
  try {
    const { username, email, password } = req.body;
    const user = await authService.createUser(username, email, password);
    const token = authService.generateToken(user);

    res.status(201).json({
      message: 'Inscription réussie',
      user: { id: user.id, username: user.username, email: user.email },
      token,
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/auth/login
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const user = await authService.authenticateUser(email, password);
    if (!user) return res.status(401).json({ error: 'Email ou mot de passe incorrect' });

    const token = authService.generateToken(user);
    res.json({
      message: 'Connexion réussie',
      user: { id: user.id, username: user.username, email: user.email },
      token,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/auth/profile
const getProfile = async (req, res, next) => {
  try {
    const user = await authService.findUserById(req.user.id);
    if (!user) return res.status(404).json({ error: 'Utilisateur non trouvé' });
    res.json({ user });
  } catch (error) {
    next(error);
  }
};

// PUT /api/auth/change-password
const changePassword = async (req, res, next) => {
  try {
    const { oldPassword, newPassword } = req.body;

    const user = await authService.updatePassword(req.user.id, oldPassword, newPassword);

    // 400 et non 401 : l'utilisateur est bien authentifié, c'est la saisie qui est fausse
    // (un 401 déclencherait la déconnexion automatique côté frontend)
    if (!user) {
      return res.status(400).json({ error: 'Ancien mot de passe incorrect' });
    }

    res.json({ message: 'Mot de passe modifié avec succès' });
  } catch (error) {
    next(error);
  }
};

// PUT /api/auth/profile
const updateProfile = async (req, res, next) => {
  try {
    const { username, email } = req.body;

    const user = await authService.updateProfile(req.user.id, username, email);

    if (!user) {
      return res.status(404).json({ error: 'Utilisateur non trouvé' });
    }

    res.json({ message: 'Profil mis à jour avec succès', user });
  } catch (error) {
    next(error);
  }
};

module.exports = { register, login, getProfile, changePassword, updateProfile };
