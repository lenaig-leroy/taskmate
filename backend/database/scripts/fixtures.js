// Données de test pour seed/reset

const authService = require('../../services/authService');
const { Task } = require('../../models');

// Date relative à aujourd'hui (format YYYY-MM-DD), pour que la démo reste réaliste
const daysFromNow = (days) => {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toISOString().slice(0, 10);
};

// Comptes de démonstration (mot de passe : secret)
const sampleUsers = [
  { username: 'alice', email: 'alice@example.com', password: 'secret' },
  { username: 'bob', email: 'bob@example.com', password: 'secret' },
];

// Tâches d'exemple, réparties entre les comptes (owner = index dans sampleUsers)
const sampleTasks = [
  {
    owner: 0,
    title: 'Finir le projet Angular',
    description: 'Compléter toutes les fonctionnalités',
    status: 'à faire',
    priority: 'haute',
    dueDate: daysFromNow(5),
  },
  {
    owner: 0,
    title: "Réviser pour l'examen",
    description: 'Revoir les cours de BDD',
    status: 'à faire',
    priority: 'moyenne',
    dueDate: daysFromNow(3),
  },
  {
    owner: 0,
    title: 'Faire les courses',
    description: 'Acheter pain, lait, fruits',
    status: 'faite',
    priority: 'basse',
    dueDate: daysFromNow(-1),
  },
  {
    owner: 1,
    title: 'Préparer la présentation',
    description: 'Slides pour la soutenance',
    status: 'à faire',
    priority: 'haute',
    dueDate: daysFromNow(10),
  },
  {
    owner: 1,
    title: 'Répondre aux emails',
    description: 'Vérifier la boîte',
    status: 'faite',
    priority: 'basse',
    dueDate: daysFromNow(-2),
  },
];

// Crée les comptes de démonstration et leurs tâches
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
