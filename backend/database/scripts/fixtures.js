// Demo data shared by db:seed and db:reset

const authService = require('../../services/authService');
const { Task } = require('../../models');

// Due dates relative to today, so the demo always looks realistic
const daysFromNow = (days) => {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toISOString().slice(0, 10);
};

// Demo accounts (password: secret)
const sampleUsers = [
  { username: 'alice', email: 'alice@example.com', password: 'secret' },
  { username: 'bob', email: 'bob@example.com', password: 'secret' },
];

// owner = index in sampleUsers
const sampleTasks = [
  {
    owner: 0,
    title: 'Finish the Angular project',
    description: 'Complete all the features',
    status: 'todo',
    priority: 'high',
    dueDate: daysFromNow(5),
  },
  {
    owner: 0,
    title: 'Study for the exam',
    description: 'Review the database lessons',
    status: 'todo',
    priority: 'medium',
    dueDate: daysFromNow(3),
  },
  {
    owner: 0,
    title: 'Go grocery shopping',
    description: 'Bread, milk, fruit',
    status: 'done',
    priority: 'low',
    dueDate: daysFromNow(-1),
  },
  {
    owner: 1,
    title: 'Prepare the presentation',
    description: 'Slides for the final review',
    status: 'todo',
    priority: 'high',
    dueDate: daysFromNow(10),
  },
  {
    owner: 1,
    title: 'Answer emails',
    description: 'Clear the inbox',
    status: 'done',
    priority: 'low',
    dueDate: daysFromNow(-2),
  },
];

const insertSampleData = async () => {
  const users = [];
  for (const { username, email, password } of sampleUsers) {
    users.push(await authService.createUser(username, email, password));
  }

  await Task.bulkCreate(
    sampleTasks.map(({ owner, ...task }) => ({ ...task, user_id: users[owner].id }))
  );

  return { users: users.length, tasks: sampleTasks.length };
};

module.exports = { sampleUsers, insertSampleData };
