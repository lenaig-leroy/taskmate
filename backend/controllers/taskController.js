// No try/catch needed: Express 5 forwards errors from async handlers to the errorHandler

const taskService = require('../services/taskService');
const { ERRORS } = require('../errors');

const TASK_NOT_FOUND = { error: ERRORS.TASK_NOT_FOUND };

// GET /api/tasks
const getTasks = async (req, res) => {
  const tasks = await taskService.getUserTasks(req.user.id);
  res.json({ tasks });
};

// GET /api/tasks/:id
const getTaskById = async (req, res) => {
  const task = await taskService.getTaskById(req.params.id, req.user.id);
  if (!task) return res.status(404).json(TASK_NOT_FOUND);
  res.json({ task });
};

// POST /api/tasks
const createTask = async (req, res) => {
  const task = await taskService.createTask(req.user.id, req.body);
  res.status(201).json({ message: 'Task created', task });
};

// PUT /api/tasks/:id
const updateTask = async (req, res) => {
  const task = await taskService.updateTask(req.params.id, req.user.id, req.body);
  if (!task) return res.status(404).json(TASK_NOT_FOUND);
  res.json({ message: 'Task updated', task });
};

// DELETE /api/tasks/:id
const deleteTask = async (req, res) => {
  const deleted = await taskService.deleteTask(req.params.id, req.user.id);
  if (!deleted) return res.status(404).json(TASK_NOT_FOUND);
  res.json({ message: 'Task deleted' });
};

module.exports = { getTasks, getTaskById, createTask, updateTask, deleteTask };
