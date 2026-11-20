# TaskMate

Application web de gestion de tâches avec authentification.

**Stack :** Angular 21 · Node.js / Express · PostgreSQL

## Sommaire

- [Installation](#installation)
- [Lancement](#lancement)
- [Comptes de test](#comptes-de-test)
- [Commandes](#commandes)
- [Structure](#structure)
- [Documentation technique](#documentation-technique)

## Installation

### Prérequis

- **Node.js** 22+ ([télécharger](https://nodejs.org/))
- **PostgreSQL** 12+ ([télécharger](https://www.postgresql.org/download/))

> Angular CLI est installé avec les dépendances du projet : pas besoin de l'installer globalement.

### Backend

```bash
cd backend
cp .env.example .env   # puis renseigner vos identifiants PostgreSQL dans .env
npm install
npm run db:setup       # créer la base de données
npm run db:seed        # insérer les données de test
```

### Frontend

À la racine du projet :

```bash
npm install
```

## Lancement

Le backend et le frontend se lancent dans **deux terminaux séparés**. Démarrez le backend en premier.

### Terminal 1 : backend

```bash
cd backend
npm start              # http://localhost:3000
```

### Terminal 2 : frontend

À la racine du projet :

```bash
npm start              # http://localhost:4200
```

Ouvrez ensuite <http://localhost:4200> dans votre navigateur.

## Comptes de test

| Email               | Mot de passe |
| ------------------- | ------------ |
| `alice@example.com` | `secret`     |
| `bob@example.com`   | `secret`     |

## Commandes

### Backend (dans `backend/`)

| Commande           | Description                            |
| ------------------ | -------------------------------------- |
| `npm start`        | Démarrer le serveur                    |
| `npm run dev`      | Mode développement (rechargement auto) |
| `npm run db:setup` | Créer la base de données               |
| `npm run db:seed`  | Insérer les données de test            |
| `npm run db:reset` | Réinitialiser la base                  |
| `npm run db:view`  | Afficher le contenu de la base         |

### Frontend (à la racine)

| Commande         | Description                            |
| ---------------- | -------------------------------------- |
| `npm start`      | Démarrer Angular                       |
| `npm run build`  | Build de production                    |
| `npm run lint`   | Vérifier le code (frontend et backend) |
| `npm run format` | Formater le code (frontend et backend) |

## Structure

```text
backend/                 # API REST Node.js / Express
├── config/              # Configuration (base de données)
├── controllers/         # Logique des routes
├── database/            # Scripts BDD (setup, seed, reset)
├── middlewares/         # Auth, validation, gestion des erreurs
├── models/              # Modèles Sequelize (User, Task)
├── routes/              # Routes de l'API
├── services/            # Logique métier
└── server.js            # Point d'entrée

src/                     # Application Angular
└── app/
    ├── auth/            # Authentification (login, register, profil)
    ├── components/      # Composants
    ├── home/            # Page d'accueil
    ├── interceptors/    # Intercepteurs HTTP (token, erreurs)
    ├── models/          # Interfaces TypeScript
    └── services/        # Services
```

## Documentation technique

Voir [NOTE_TECHNIQUE.md](NOTE_TECHNIQUE.md) pour l'architecture détaillée.
