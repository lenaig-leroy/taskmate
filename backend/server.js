// Serveur Express - API REST gestionnaire de tâches

// Chargement des variables d'environnement depuis .env (avant tout le reste)
require('dotenv').config();
require('./config/env').checkEnv();

const express = require('express');
const cors = require('cors');
const { testConnection } = require('./config/database');
const { syncDatabase } = require('./models');
const authRoutes = require('./routes/auth');
const taskRoutes = require('./routes/tasks');
const { errorHandler, notFoundHandler } = require('./middlewares/errorHandler');

const app = express();
const PORT = process.env.PORT || 3000;

// ========================================
// Middlewares globaux
// ========================================

// Activation CORS pour autoriser les requêtes depuis le frontend Angular
app.use(cors());

// Parsing du body JSON des requêtes
app.use(express.json());

// Parsing des données URL-encoded (formulaires)
app.use(express.urlencoded({ extended: true }));

// ========================================
// Routes de l'API
// ========================================

// Route racine de l'API (healthcheck simple)
app.get('/api', (req, res) => res.json({ message: 'API Gestionnaire de tâches' }));

// Endpoint de healthcheck pour monitoring
app.get('/api/health', (req, res) => res.json({ status: 'OK' }));

// Routes d'authentification (register, login, profile, change-password)
app.use('/api/auth', authRoutes);

// Routes de gestion des tâches (CRUD complet)
app.use('/api/tasks', taskRoutes);

// ========================================
// Gestion des erreurs (à la fin de la chaîne)
// ========================================

// Middleware 404 pour les routes non trouvées
app.use(notFoundHandler);

// Middleware de gestion centralisée des erreurs
app.use(errorHandler);

// ========================================
// Démarrage du serveur
// ========================================

(async () => {
  try {
    // Test de la connexion à PostgreSQL
    await testConnection();

    // Synchronisation des modèles Sequelize (création des tables)
    // false = ne pas supprimer les données existantes
    await syncDatabase(false);

    // Démarrage du serveur Express
    app.listen(PORT, () => console.log(`Server: http://localhost:${PORT}`));
  } catch (error) {
    console.error('Erreur au démarrage du serveur:', error.message);
    process.exit(1);
  }
})();
