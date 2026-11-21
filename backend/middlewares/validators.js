const { body, validationResult } = require('express-validator');
const { TASK_STATUSES, TASK_PRIORITIES } = require('../models/taskValues');
const { ERRORS } = require('../errors');

// Returns the error code of the first failing rule, if any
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
    .withMessage(ERRORS.USERNAME_REQUIRED)
    .isLength({ min: 3, max: 50 })
    .withMessage(ERRORS.USERNAME_LENGTH);

// Lowercased so that "Alice@Example.com" and "alice@example.com" are the same account.
// Not normalizeEmail(): it rewrites Gmail addresses (removes dots and "+tags").
const email = () =>
  body('email')
    .trim()
    .notEmpty()
    .withMessage(ERRORS.EMAIL_REQUIRED)
    .isEmail()
    .withMessage(ERRORS.EMAIL_INVALID)
    .toLowerCase();

const newPassword = (field) =>
  body(field)
    .notEmpty()
    .withMessage(ERRORS.PASSWORD_REQUIRED)
    .isLength({ min: 6 })
    .withMessage(ERRORS.PASSWORD_TOO_SHORT);

// Shared by create and update; on update, every field is optional
const taskFields = [
  body('description').optional().trim(),
  body('status').optional().isIn(TASK_STATUSES).withMessage(ERRORS.INVALID_STATUS),
  body('priority').optional().isIn(TASK_PRIORITIES).withMessage(ERRORS.INVALID_PRIORITY),
  // 'falsy': an empty or null date means "no due date"
  body('dueDate').optional({ values: 'falsy' }).isISO8601().withMessage(ERRORS.INVALID_DATE),
];

const taskTitle = () =>
  body('title')
    .trim()
    .notEmpty()
    .withMessage(ERRORS.TITLE_REQUIRED)
    .isLength({ max: 100 })
    .withMessage(ERRORS.TITLE_TOO_LONG);

const registerValidation = [username(), email(), newPassword('password'), validate];

const loginValidation = [
  email(),
  body('password').notEmpty().withMessage(ERRORS.PASSWORD_REQUIRED),
  validate,
];

const updateProfileValidation = [username(), email(), validate];

const changePasswordValidation = [
  body('oldPassword').notEmpty().withMessage(ERRORS.OLD_PASSWORD_REQUIRED),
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
