// Validation des données avec express-validator

const { body, validationResult } = require('express-validator');

// Helper de validation
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ error: errors.array()[0].msg });
  next();
};

// Validation inscription
const registerValidation = [
  body('username')
    .trim()
    .notEmpty()
    .withMessage("Nom d'utilisateur requis")
    .isLength({ min: 3, max: 50 })
    .withMessage('3-50 caractères requis'),
  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email requis')
    .isEmail()
    .withMessage('Email invalide')
    .normalizeEmail(),
  body('password')
    .notEmpty()
    .withMessage('Mot de passe requis')
    .isLength({ min: 6 })
    .withMessage('6 caractères minimum'),
  validate,
];

// Validation connexion
const loginValidation = [
  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email requis')
    .isEmail()
    .withMessage('Email invalide')
    .normalizeEmail(),
  body('password').notEmpty().withMessage('Mot de passe requis'),
  validate,
];

// Validation création tâche
const createTaskValidation = [
  body('title')
    .trim()
    .notEmpty()
    .withMessage('Titre requis')
    .isLength({ min: 1, max: 100 })
    .withMessage('1-100 caractères'),
  body('description').optional().trim(),
  body('status').optional().isIn(['à faire', 'faite']).withMessage('Statut invalide'),
  body('priority').optional().isIn(['basse', 'moyenne', 'haute']).withMessage('Priorité invalide'),
  body('dueDate').optional({ values: 'falsy' }).isISO8601().withMessage('Date invalide'),
  validate,
];

// Validation update tâche
const updateTaskValidation = [
  body('title')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Titre requis')
    .isLength({ min: 1, max: 100 })
    .withMessage('1-100 caractères'),
  body('description').optional().trim(),
  body('status').optional().isIn(['à faire', 'faite']).withMessage('Statut invalide'),
  body('priority').optional().isIn(['basse', 'moyenne', 'haute']).withMessage('Priorité invalide'),
  body('dueDate').optional({ values: 'falsy' }).isISO8601().withMessage('Date invalide'),
  validate,
];

// Validation changement mot de passe
const changePasswordValidation = [
  body('oldPassword').notEmpty().withMessage('Ancien mot de passe requis'),
  body('newPassword')
    .notEmpty()
    .withMessage('Nouveau mot de passe requis')
    .isLength({ min: 6 })
    .withMessage('Le mot de passe doit contenir au moins 6 caractères'),
  validate,
];

// Validation update profil
const updateProfileValidation = [
  body('username')
    .trim()
    .notEmpty()
    .withMessage("Nom d'utilisateur requis")
    .isLength({ min: 3, max: 50 })
    .withMessage('3-50 caractères requis'),
  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email requis')
    .isEmail()
    .withMessage('Email invalide')
    .normalizeEmail(),
  validate,
];

module.exports = {
  registerValidation,
  loginValidation,
  createTaskValidation,
  updateTaskValidation,
  changePasswordValidation,
  updateProfileValidation,
};
