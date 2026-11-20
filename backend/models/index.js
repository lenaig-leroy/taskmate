const { sequelize } = require('../config/database');
const User = require('./User');
const Task = require('./Task');

User.hasMany(Task, { foreignKey: 'user_id', as: 'tasks', onDelete: 'CASCADE' });
Task.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

// force = true drops and recreates the tables (used by db:reset)
const syncDatabase = (force = false) => sequelize.sync({ force });

module.exports = { sequelize, User, Task, syncDatabase };
