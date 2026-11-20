# TaskMate

Application web de gestion de tâches avec authentification.

**Stack :** Angular 20 + Node.js/Express + PostgreSQL

## Installation

### Prérequis
- **Node.js** 18+ ([télécharger](https://nodejs.org/))
- **PostgreSQL** 12+ ([télécharger](https://www.postgresql.org/download/))
- **Angular CLI** 20+ : `npm install -g @angular/cli`

### Backend

**Backend**
```bash
cd backend
cp .env.example .env
# Éditer .env avec vos identifiants PostgreSQL
npm install
npm run db:setup
npm run db:seed
npm start              # http://localhost:3000
```

### Frontend

```bash
npm install
npm start              # http://localhost:4200
```

## Comptes de test

| Email             | Mot de passe |
|-------------------|--------------|
| alice@example.com | secret       |
| bob@example.com   | secret       |

## Commandes

### Backend
```bash
npm start              # Démarrer le serveur
npm run dev            # Mode développement (nodemon)
npm run db:setup       # Créer la base de données
npm run db:seed        # Insérer les données de test
npm run db:reset       # Réinitialiser la base
npm run db:view        # Afficher le contenu
```

### Frontend
```bash
npm start              # Démarrer Angular
npm run build          # Build de production
npm run lint           # Vérifier le code
npm run format         # Formater le code
```

## Structure

```
backend/               # API REST Node.js/Express
  ├── config/          # Configuration
  ├── controllers/     # Logique des routes
  ├── database/        # Scripts BDD
  ├── middlewares/     # Auth, validation, errors
  ├── models/          # Sequelize (User, Task)
  ├── routes/          # Routes API
  ├── services/        # Logique métier
  └── server.js
src/                   # Application Angular
  └── app/
      ├── auth/        # Authentification
      ├── components/  # Composants
      ├── services/    # Services
      └── models/      # Interfaces TypeScript
```

## Documentation technique

Voir [NOTE_TECHNIQUE.md](NOTE_TECHNIQUE.md) pour l'architecture détaillée.
