# Note technique – TaskMate

Application de gestion de tâches avec authentification JWT.

**Stack :** Angular 20 · Node.js / Express · PostgreSQL · Sequelize (ORM)

## Sommaire

- [Démarrage rapide](#démarrage-rapide)
- [Architecture technique](#architecture-technique)
- [Base de données](#base-de-données)
- [API REST](#api-rest)
- [Authentification](#authentification)
- [Commandes](#commandes)

---

## Démarrage rapide

### Prérequis

| Outil       | Version min. | Installation                                           | Vérification     |
| ----------- | ------------ | ------------------------------------------------------ | ---------------- |
| Node.js     | 18+          | [nodejs.org](https://nodejs.org/)                      | `node --version` |
| PostgreSQL  | 12+          | [postgresql.org](https://www.postgresql.org/download/) | `psql --version` |
| Angular CLI | 20+          | `npm install -g @angular/cli`                          | `ng version`     |

> **Important :** démarrez le service PostgreSQL avant de continuer.

### Étape 1 : configurer le backend

```bash
cd backend
cp .env.example .env
```

Renseignez ensuite le fichier `.env` :

```env
# Serveur
PORT=3000
NODE_ENV=development

# Base de données PostgreSQL
DB_HOST=localhost
DB_PORT=5432
DB_NAME=gestionnaire_taches
DB_USER=postgres
DB_PASSWORD=votre_mot_de_passe_postgres

# Clé secrète JWT (32 caractères minimum)
JWT_SECRET=votre_secret_jwt_tres_complexe_et_long
```

### Étape 2 : installer et démarrer le backend

```bash
npm install
npm run db:setup       # créer la base de données
npm run db:seed        # insérer les données de test
npm start              # http://localhost:3000
```

**Vérification :** <http://localhost:3000/api/health> doit renvoyer `{"status":"OK"}`.

### Étape 3 : démarrer le frontend

Dans un **nouveau terminal**, à la racine du projet :

```bash
npm install
npm start              # http://localhost:4200
```

**Vérification :** <http://localhost:4200> affiche la page d'accueil de TaskMate.

### Étape 4 : tester

| Email               | Mot de passe |
| ------------------- | ------------ |
| `alice@example.com` | `secret`     |
| `bob@example.com`   | `secret`     |

Parcours à tester : se connecter → consulter ses tâches → créer, modifier, supprimer une tâche.

---

## Architecture technique

### Backend : architecture en couches

```text
Routes → Middlewares → Controllers → Services → Models → PostgreSQL
```

| Fichier / dossier | Rôle                                          |
| ----------------- | --------------------------------------------- |
| `server.js`       | Point d'entrée                                |
| `routes/`         | Définition des endpoints                      |
| `middlewares/`    | Authentification, validation, erreurs         |
| `controllers/`    | Réception des requêtes, envoi des réponses    |
| `services/`       | Logique métier                                |
| `models/`         | Modèles Sequelize et relations                |
| `config/`         | Connexion à la base de données                |
| `database/`       | Scripts de création, seed et réinitialisation |

### Frontend : application Angular

| Dossier (`src/app/`) | Rôle                                                           |
| -------------------- | -------------------------------------------------------------- |
| `auth/`              | Login, register, profil, `auth.service` et `auth.guard`        |
| `components/`        | Navbar, footer, gestion des tâches (liste, formulaire), modale |
| `home/`              | Page d'accueil                                                 |
| `services/`          | `task.service` (appels à l'API des tâches)                     |
| `interceptors/`      | Ajout du token JWT, gestion des erreurs HTTP                   |
| `models/`            | Interfaces TypeScript (`User`, `Task`)                         |

---

## Base de données

### Tables

**`users`**

| Colonne                    | Description                |
| -------------------------- | -------------------------- |
| `id`                       | Clé primaire               |
| `username`                 | Nom d'utilisateur (unique) |
| `email`                    | Email (unique)             |
| `password`                 | Mot de passe haché         |
| `created_at`, `updated_at` | Dates de suivi             |

**`tasks`**

| Colonne                    | Description                   |
| -------------------------- | ----------------------------- |
| `id`                       | Clé primaire                  |
| `user_id`                  | Clé étrangère vers `users`    |
| `title`                    | Titre                         |
| `description`              | Description                   |
| `status`                   | `à faire` ou `faite`          |
| `priority`                 | `basse`, `moyenne` ou `haute` |
| `due_date`                 | Date d'échéance               |
| `created_at`, `updated_at` | Dates de suivi                |

**Relation :** un utilisateur possède plusieurs tâches (1 → N). Supprimer un utilisateur supprime ses tâches (cascade).

---

## API REST

| Méthode  | Endpoint                    | Accès  | Description              |
| -------- | --------------------------- | ------ | ------------------------ |
| `GET`    | `/api/health`               | Public | Vérifier l'état de l'API |
| `POST`   | `/api/auth/register`        | Public | Créer un compte          |
| `POST`   | `/api/auth/login`           | Public | Se connecter             |
| `GET`    | `/api/auth/profile`         | JWT    | Consulter son profil     |
| `PUT`    | `/api/auth/profile`         | JWT    | Modifier son profil      |
| `PUT`    | `/api/auth/change-password` | JWT    | Changer son mot de passe |
| `GET`    | `/api/tasks`                | JWT    | Lister ses tâches        |
| `GET`    | `/api/tasks/:id`            | JWT    | Consulter une tâche      |
| `POST`   | `/api/tasks`                | JWT    | Créer une tâche          |
| `PUT`    | `/api/tasks/:id`            | JWT    | Modifier une tâche       |
| `DELETE` | `/api/tasks/:id`            | JWT    | Supprimer une tâche      |

---

## Authentification

- **JWT** : token valable 7 jours, stocké côté client dans le `sessionStorage`.
- **bcrypt** : hachage des mots de passe.
- **express-validator** : validation des données reçues par l'API.

---

## Commandes

### À la racine du projet

| Commande         | Description                            |
| ---------------- | -------------------------------------- |
| `npm start`      | Démarrer le frontend                   |
| `npm run lint`   | Vérifier le code (frontend et backend) |
| `npm run format` | Formater le code (frontend et backend) |

### Dans `backend/`

| Commande           | Description                            |
| ------------------ | -------------------------------------- |
| `npm start`        | Démarrer le serveur                    |
| `npm run dev`      | Mode développement (rechargement auto) |
| `npm run db:view`  | Afficher le contenu de la base         |
| `npm run db:reset` | Réinitialiser la base                  |
