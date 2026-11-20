// Every query is filtered by user_id: a user can only see and change their own tasks

const { Task } = require('../models');
const { DEFAULT_STATUS, DEFAULT_PRIORITY } = require('../models/taskValues');

const EDITABLE_FIELDS = ['title', 'description', 'status', 'priority', 'dueDate'];

class TaskService {
  async getUserTasks(userId) {
    return Task.findAll({ where: { user_id: userId }, order: [['createdAt', 'DESC']] });
  }

  async getTaskById(taskId, userId) {
    return Task.findOne({ where: { id: taskId, user_id: userId } });
  }

  // taskData = {}: with Express 5, req.body is undefined when the request has no body
  async createTask(userId, taskData = {}) {
    const { title, description, status, priority, dueDate } = taskData;
    return Task.create({
      user_id: userId,
      title,
      description: description || '',
      status: status || DEFAULT_STATUS,
      priority: priority || DEFAULT_PRIORITY,
      dueDate: dueDate || null,
    });
  }

  // Partial update: only the fields present in updateData are changed
  async updateTask(taskId, userId, updateData = {}) {
    const task = await this.getTaskById(taskId, userId);
    if (!task) return null;

    for (const field of EDITABLE_FIELDS) {
      if (updateData[field] !== undefined) task[field] = updateData[field];
    }
    // The form sends an empty string when there is no due date
    if (task.dueDate === '') task.dueDate = null;

    await task.save();
    return task;
  }

  async deleteTask(taskId, userId) {
    const deletedCount = await Task.destroy({ where: { id: taskId, user_id: userId } });
    return deletedCount > 0;
  }
}

module.exports = new TaskService();
