const express = require('express');
const authMiddleware = require('../middlewares/auth');
const {
  getTasks,
  getTaskById,
  createTask,
  updateTask,
  deleteTask,
} = require('../controllers/taskController');
const { createTaskValidation, updateTaskValidation } = require('../middlewares/validators');

const router = express.Router();

// Every task route requires authentication
router.use(authMiddleware);

router.get('/', getTasks);
router.get('/:id', getTaskById);
router.post('/', createTaskValidation, createTask);
router.put('/:id', updateTaskValidation, updateTask);
router.delete('/:id', deleteTask);

module.exports = router;
