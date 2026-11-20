// Routes de gestion des tâches (/api/tasks)
// Toutes protégées par authMiddleware

const express = require('express');
const router = express.Router();
const {
  getTasks,
  getTaskById,
  createTask,
  updateTask,
  deleteTask,
} = require('../controllers/taskController');
const authMiddleware = require('../middlewares/auth');
const { createTaskValidation, updateTaskValidation } = require('../middlewares/validators');

// Protection JWT sur toutes les routes de ce router
router.use(authMiddleware);

// GET /api/tasks - Récupération de toutes les tâches de l'utilisateur connecté
router.get('/', getTasks);

// GET /api/tasks/:id - Récupération d'une tâche spécifique par ID
router.get('/:id', getTaskById);

// POST /api/tasks - Création d'une nouvelle tâche
// Validation: title, description, status, priority, dueDate (optionnels)
router.post('/', createTaskValidation, createTask);

// PUT /api/tasks/:id - Mise à jour d'une tâche existante
// Validation: tous les champs optionnels mais doivent être valides s'ils sont fournis
router.put('/:id', updateTaskValidation, updateTask);

// DELETE /api/tasks/:id - Suppression d'une tâche
router.delete('/:id', deleteTask);

module.exports = router;
