// Service de gestion des tâches (Singleton)
// Toutes les méthodes filtrent par userId pour la sécurité

const { Task } = require('../models');

class TaskService {
  // Récupère toutes les tâches d'un utilisateur
  async getUserTasks(user_id) {
    return Task.findAll({
      where: { user_id },
      order: [['createdAt', 'DESC']],
      include: [{ association: 'user' }],
    });
  }

  // Récupère une tâche par ID (vérifie userId) et charge aussi l'utilisateur associé (cascade)
  async getTaskById(taskId, userId) {
    return Task.findOne({
      where: { id: taskId, user_id: userId },
      include: [{ association: 'user' }],
    });
  }

  // Crée une nouvelle tâche
  async createTask(userId, taskData) {
    const { title, description, status, priority, dueDate } = taskData;
    return Task.create({
      userId,
      title,
      description: description || '',
      status: status || 'à faire',
      priority: priority || 'moyenne',
      dueDate: dueDate || null,
    });
  }

  // Met à jour une tâche (update partiel)
  async updateTask(taskId, userId, updateData) {
    const task = await this.getTaskById(taskId, userId);
    if (!task) return null;

    const fields = ['title', 'description', 'status', 'priority', 'dueDate'];
    fields.forEach((field) => {
      if (updateData[field] !== undefined) task[field] = updateData[field];
    });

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
