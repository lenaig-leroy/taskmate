const express = require('express');
const authMiddleware = require('../middlewares/auth');
const { blockedInDemo, loginLimiter } = require('../middlewares/demo');
const { ERRORS } = require('../errors');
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

const lockedInDemo = blockedInDemo(ERRORS.DEMO_ACCOUNT_LOCKED);

// Public
router.post(
  '/register',
  blockedInDemo(ERRORS.REGISTRATION_DISABLED),
  loginLimiter,
  registerValidation,
  register
);
router.post('/login', loginLimiter, loginValidation, login);

// Authenticated
router.get('/profile', authMiddleware, getProfile);
router.put('/profile', authMiddleware, lockedInDemo, updateProfileValidation, updateProfile);
router.put(
  '/change-password',
  authMiddleware,
  lockedInDemo,
  changePasswordValidation,
  changePassword
);

module.exports = router;
