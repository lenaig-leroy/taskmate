// Allowed task values: single source of truth for the model, the validators and the service

const TASK_STATUSES = ['todo', 'done'];
const TASK_PRIORITIES = ['low', 'medium', 'high'];

const DEFAULT_STATUS = 'todo';
const DEFAULT_PRIORITY = 'medium';

module.exports = { TASK_STATUSES, TASK_PRIORITIES, DEFAULT_STATUS, DEFAULT_PRIORITY };
