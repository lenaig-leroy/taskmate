// Routes d'authentification (/api/auth)

const express = require('express');
const router = express.Router();
const {
  register,
  login,
  getProfile,
  changePassword,
  updateProfile,
} = require('../controllers/authController');
const authMiddleware = require('../middlewares/auth');
const {
  registerValidation,
  loginValidation,
  changePasswordValidation,
  updateProfileValidation,
} = require('../middlewares/validators');

// POST /api/auth/register - Inscription d'un nouvel utilisateur
// Validation: username (3-50 car), email, password (6+ car)
router.post('/register', registerValidation, register);

// POST /api/auth/login - Connexion d'un utilisateur existant
// Validation: email, password
router.post('/login', loginValidation, login);

// GET /api/auth/profile - Récupération du profil de l'utilisateur connecté
// Protection: authMiddleware (JWT requis)
router.get('/profile', authMiddleware, getProfile);

// PUT /api/auth/profile - Mise à jour du profil (username, email)
// Protection: authMiddleware (JWT requis)
// Validation: username (3-50 car), email
router.put('/profile', authMiddleware, updateProfileValidation, updateProfile);

// PUT /api/auth/change-password - Changement de mot de passe
// Protection: authMiddleware (JWT requis)
// Validation: oldPassword, newPassword (6+ car)
router.put('/change-password', authMiddleware, changePasswordValidation, changePassword);

module.exports = router;
