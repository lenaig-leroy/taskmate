const express = require('express');
const authMiddleware = require('../middlewares/auth');
const {
  register,
  login,
  getProfile,
  updateProfile,
  changePassword,
} = require('../controllers/authController');
const {
  registerValidation,
  loginValidation,
  updateProfileValidation,
  changePasswordValidation,
} = require('../middlewares/validators');

const router = express.Router();

// Public
router.post('/register', registerValidation, register);
router.post('/login', loginValidation, login);

// Authenticated
router.get('/profile', authMiddleware, getProfile);
router.put('/profile', authMiddleware, updateProfileValidation, updateProfile);
router.put('/change-password', authMiddleware, changePasswordValidation, changePassword);

module.exports = router;
