const { body, validationResult } = require('express-validator');
const { TASK_STATUSES, TASK_PRIORITIES } = require('../models/taskValues');

// Returns the first validation error, if any
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ error: errors.array()[0].msg });
  next();
};

// Reusable field rules
const username = () =>
  body('username')
    .trim()
    .notEmpty()
    .withMessage("Nom d'utilisateur requis")
    .isLength({ min: 3, max: 50 })
    .withMessage('3-50 caractères requis');

const email = () =>
  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email requis')
    .isEmail()
    .withMessage('Email invalide')
    .normalizeEmail();

const newPassword = (field) =>
  body(field)
    .notEmpty()
    .withMessage('Mot de passe requis')
    .isLength({ min: 6 })
    .withMessage('6 caractères minimum');

// Shared by create and update; on update, every field is optional
const taskFields = [
  body('description').optional().trim(),
  body('status').optional().isIn(TASK_STATUSES).withMessage('Statut invalide'),
  body('priority').optional().isIn(TASK_PRIORITIES).withMessage('Priorité invalide'),
  // 'falsy': an empty or null date means "no due date"
  body('dueDate').optional({ values: 'falsy' }).isISO8601().withMessage('Date invalide'),
];

const taskTitle = () =>
  body('title')
    .trim()
    .notEmpty()
    .withMessage('Titre requis')
    .isLength({ max: 100 })
    .withMessage('100 caractères maximum');

const registerValidation = [username(), email(), newPassword('password'), validate];

const loginValidation = [
  email(),
  body('password').notEmpty().withMessage('Mot de passe requis'),
  validate,
];

const updateProfileValidation = [username(), email(), validate];

const changePasswordValidation = [
  body('oldPassword').notEmpty().withMessage('Ancien mot de passe requis'),
  newPassword('newPassword'),
  validate,
];

const createTaskValidation = [taskTitle(), ...taskFields, validate];

const updateTaskValidation = [taskTitle().optional(), ...taskFields, validate];

module.exports = {
  registerValidation,
  loginValidation,
  updateProfileValidation,
  changePasswordValidation,
  createTaskValidation,
  updateTaskValidation,
};
