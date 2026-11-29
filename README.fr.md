# TaskMate

[English](README.md) | Français

Un gestionnaire de tâches full-stack : créez, priorisez et suivez vos tâches.

**Démo en ligne : <https://taskmate-qy8a.onrender.com>** (le serveur gratuit se met en veille quand personne ne l'utilise : la première page peut mettre jusqu'à une minute à charger ; les données de démonstration sont remises à zéro chaque nuit).

<p align="center">
  <img src="src/assets/mock-up.png" alt="Page des tâches de TaskMate sur un téléphone" width="300" />
</p>

## Sommaire

- [Fonctionnalités](#fonctionnalités)
- [Technologies](#technologies)
- [Installation](#installation)
- [Comptes de démonstration](#comptes-de-démonstration)
- [Commandes](#commandes)
- [Structure du projet](#structure-du-projet)
- [Conception](#conception)
- [Documentation](#documentation)
- [Licence](#licence)

## Fonctionnalités

- **Comptes** : inscription, connexion, modification du profil et du mot de passe
- **Tâches** : création, modification, suppression, passage en « faite », avec une priorité et une date limite facultative
- **Filtres et recherche** : toutes / à faire / faites, recherche par titre
- **Français et anglais** : bouton FR | EN, langue du navigateur détectée à la première visite, choix mémorisé
- **Responsive** : pensé pour le mobile comme pour l'ordinateur
- **Sécurisé** : mots de passe hachés avec bcrypt, authentification JWT, validation des données, chaque utilisateur ne voit que ses tâches

## Technologies

| Couche          | Technologies                                                                  |
| --------------- | ----------------------------------------------------------------------------- |
| Frontend        | Angular 22, TypeScript, RxJS, ngx-translate, Bootstrap 5                      |
| Backend         | Node.js 26, Express 5, Sequelize, express-validator, JWT, bcrypt              |
| Base de données | PostgreSQL                                                                    |
| Tests           | node:test + supertest, Vitest, Playwright (bout en bout, régression visuelle) |
| DevOps          | Docker, Docker Compose, GitHub Actions (CI), ESLint, Prettier                 |

## Installation

### Avec Docker (le plus rapide)

Seul [Docker Desktop](https://www.docker.com/products/docker-desktop/) est nécessaire :

```bash
git clone https://github.com/lenaig-leroy/taskmate.git
cd taskmate
docker compose up --build
```

Ouvrez ensuite <http://localhost:8080>. La base de données, l'API et le site tournent chacun dans leur conteneur ; les données de démonstration sont créées au premier démarrage.

### Sans Docker

#### Prérequis

- [Node.js](https://nodejs.org/) 26 ou plus (voir `.nvmrc`)
- [PostgreSQL](https://www.postgresql.org/download/) 12 ou plus, démarré

#### Mise en place

```bash
git clone https://github.com/lenaig-leroy/taskmate.git
cd taskmate

# Backend
cd backend
cp .env.example .env    # puis renseigner vos identifiants PostgreSQL et un secret JWT
npm install
npm run db:setup        # crée la base de données
npm run db:seed         # crée les tables et les données de démonstration
cd ..

# Frontend
npm install
```

#### Lancement

Le backend et le frontend se lancent dans **deux terminaux**. Démarrez le
backend en premier.

```bash
# Terminal 1
cd backend
npm run dev             # API sur http://localhost:3000
```

```bash
# Terminal 2 (racine du projet)
npm start               # Application sur http://localhost:4200
```

Ouvrez ensuite <http://localhost:4200>.

## Comptes de démonstration

| Email              | Mot de passe |
| ------------------ | ------------ |
| `john@example.com` | `secret`     |
| `mary@example.com` | `secret`     |

## Commandes

**Backend** (dans `backend/`)

| Commande           | Description                                         |
| ------------------ | --------------------------------------------------- |
| `npm start`        | Démarrer l'API                                      |
| `npm run dev`      | Démarrer l'API et la relancer à chaque modification |
| `npm run db:setup` | Créer la base de données                            |
| `npm run db:seed`  | Créer les tables et insérer les données de démo     |
| `npm run db:reset` | **Effacer toutes les données** et recréer la démo   |
| `npm run db:view`  | Afficher les utilisateurs et les tâches             |
| `npm test`         | Lancer les tests de l'API (base de test séparée)    |

**Frontend** (racine du projet)

| Commande         | Description                                     |
| ---------------- | ----------------------------------------------- |
| `npm start`      | Lancer l'application en développement           |
| `npm run build`  | Build de production                             |
| `npm test`       | Lancer les tests unitaires du frontend (Vitest) |
| `npm run e2e`    | Lancer les tests de bout en bout (Playwright)   |
| `npm run lint`   | Vérifier le code du frontend et du backend      |
| `npm run format` | Formater tout le projet avec Prettier           |

## Structure du projet

```text
backend/                 API REST Express
├── config/              Variables d'environnement, connexion à la base
├── controllers/         Traitement des requêtes
├── database/            Scripts setup, seed, reset et view
├── middlewares/         Authentification, validation, gestion des erreurs
├── models/              Modèles Sequelize (User, Task)
├── routes/              Points d'entrée de l'API
├── services/            Logique métier
├── test/                Tests de l'API (node:test + supertest)
├── app.js               Application Express : middlewares, routes, erreurs
├── errors.js            Codes d'erreur de l'API
└── server.js            Point d'entrée : connexion à la base, puis démarrage

src/                     Application Angular
├── app/
│   ├── auth/            Connexion, inscription, profil, service et guard d'authentification
│   ├── components/      Barre de navigation, pied de page, page des tâches, liste, formulaire, modale
│   ├── home/            Page d'accueil
│   ├── interceptors/    Ajout du JWT et gestion des erreurs
│   ├── models/          Interfaces TypeScript
│   └── services/        Appels à l'API, langue
└── assets/i18n/         Traductions (en.json, fr.json)

docs/                    Documentation technique
```

## Conception

L'interface a été maquettée avant le développement. Maquette de la page d'accueil :

<p align="center">
  <img src="src/assets/maquette.png" alt="Maquette de la page d'accueil" width="700" />
</p>

## Documentation

La documentation technique, en anglais, se trouve dans [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) : architecture, schéma de la base de données, API REST, codes d'erreur et traduction.

## Licence

© 2026 Lenaïg Leroy. Tous droits réservés. Le code est publié pour être consulté, pas pour être réutilisé.
