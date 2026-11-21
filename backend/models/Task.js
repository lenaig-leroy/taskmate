const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');
const {
  TASK_STATUSES,
  TASK_PRIORITIES,
  DEFAULT_STATUS,
  DEFAULT_PRIORITY,
} = require('./taskValues');

const Task = sequelize.define(
  'Task',
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    user_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: { model: 'users', key: 'id' },
    },
    title: {
      type: DataTypes.STRING(100),
      allowNull: false,
      validate: { notEmpty: true, len: [1, 100] },
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    status: {
      type: DataTypes.ENUM(...TASK_STATUSES),
      allowNull: false,
      defaultValue: DEFAULT_STATUS,
    },
    priority: {
      type: DataTypes.ENUM(...TASK_PRIORITIES),
      allowNull: false,
      defaultValue: DEFAULT_PRIORITY,
    },
    // DATEONLY: stored and returned as 'YYYY-MM-DD', without time zone issues
    dueDate: {
      type: DataTypes.DATEONLY,
      allowNull: true,
    },
  },
  {
    tableName: 'tasks',
    timestamps: true,
    underscored: true, // snake_case columns: user_id, due_date, created_at...
    indexes: [
      // Matches the main query: a user's tasks, newest first (see taskService.getUserTasks).
      // PostgreSQL does not index foreign keys automatically.
      { name: 'tasks_user_id_created_at', fields: ['user_id', 'created_at'] },
    ],
  }
);

module.exports = Task;
