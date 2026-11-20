// Service de gestion des tâches (Singleton)
// Toutes les méthodes filtrent par userId pour la sécurité

const { Task } = require('../models');

class TaskService {
  // Récupère toutes les tâches d'un utilisateur
  async getUserTasks(userId) {
    return Task.findAll({
      where: { user_id: userId },
      order: [['createdAt', 'DESC']],
    });
  }

  // Récupère une tâche par ID, uniquement si elle appartient à l'utilisateur
  async getTaskById(taskId, userId) {
    return Task.findOne({
      where: { id: taskId, user_id: userId },
    });
  }

  // Crée une nouvelle tâche
  async createTask(userId, taskData = {}) {
    const { title, description, status, priority, dueDate } = taskData;
    return Task.create({
      user_id: userId,
      title,
      description: description || '',
      status: status || 'à faire',
      priority: priority || 'moyenne',
      dueDate: dueDate || null,
    });
  }

  // Met à jour une tâche (update partiel)
  // updateData = {} : avec Express 5, req.body vaut undefined si la requête n'a pas de corps
  async updateTask(taskId, userId, updateData = {}) {
    const task = await this.getTaskById(taskId, userId);
    if (!task) return null;

    const fields = ['title', 'description', 'status', 'priority', 'dueDate'];
    fields.forEach((field) => {
      if (updateData[field] !== undefined) task[field] = updateData[field];
    });
    // Une date vide envoyée par le formulaire signifie « pas de date limite »
    if (task.dueDate === '') task.dueDate = null;

    await task.save();
    return task;
  }

  // Supprime une tâche
  async deleteTask(taskId, userId) {
    const task = await this.getTaskById(taskId, userId);
    if (!task) return false;
    await task.destroy();
    return true;
  }
}

module.exports = new TaskService();
