# Note Technique - TaskMate

Application de gestion de tâches avec authentification JWT.

**Stack :** Angular 20 + Node.js/Express + PostgreSQL + Sequelize ORM

---

## Démarrage rapide (5 minutes)

### Prérequis à installer

| Outil       | Version min. | Installation                         | Vérification     |
|-------------|--------------|--------------------------------------|------------------|
| Node.js     | 18+          | https://nodejs.org/                  | `node --version` |
| PostgreSQL  | 12+          | https://www.postgresql.org/download/ | `psql --version` |
| Angular CLI | 20+          | `npm install -g @angular/cli`        | `ng version`     |

**Important :** Démarrer le service PostgreSQL avant de continuer.

### Lancer le projet

#### Étape 1 : Configurer le backend

```bash
cd backend
cp .env.example .env
```

**Éditer le fichier `.env` :**
```env
# Identifiants PostgreSQL
DB_USER=postgres
DB_PASSWORD=votre_mot_de_passe_postgres
DB_NAME=gestionnaire_taches
DB_HOST=localhost
DB_PORT=5432

# Clé secrète JWT (minimum 32 caractères)
JWT_SECRET=votre_secret_jwt_tres_complexe_et_long

# Port du serveur
PORT=3000
```

#### Étape 2 : Installer et démarrer le backend

```bash
npm run install:all    # Installation + création BDD + seed (2-3 min)
npm start              # http://localhost:3000
```

**Vérification :** http://localhost:3000/api/health → `{"status":"OK"}`

#### Étape 3 : Démarrer le frontend (nouveau terminal)

```bash
cd ..
npm install
ng serve              # http://localhost:4200
```

**Vérification :** http://localhost:4200 → page d'accueil TaskMate

#### Étape 4 : Tester

**Comptes :** alice@example.com / secret | bob@example.com / secret

**Actions :** Se connecter → Voir tâches → Créer/Modifier/Supprimer

---

## Architecture technique

### Pattern MVC (Backend)

```
Routes → Middlewares → Controllers → Services → Models → PostgreSQL
```

**Fichiers principaux :**
- `backend/server.js` : Point d'entrée
- `backend/routes/` : Définition des endpoints
- `backend/controllers/` : Logique des routes
- `backend/services/` : Logique métier
- `backend/models/` : Modèles Sequelize
- `backend/middlewares/` : Auth, validation, erreurs

### Architecture Angular (Frontend)

**Composants principaux :**
- `auth/` : Authentification (login, register, profile)
- `components/` : Composants réutilisables (navbar, task-manager, etc.)
- `services/` : Services Angular (auth.service, task.service)
- `interceptors/` : Injection JWT, gestion erreurs HTTP
- `guards/` : Protection des routes

---

## Base de données

### Tables

**users**
- id, username, email, password, created_at, updated_at

**tasks**
- id, user_id (FK), title, description, status, priority, due_date, created_at, updated_at

**Relation :** 1 user → N tasks (cascade delete)

---

## API REST

**Public :** POST /api/auth/register, POST /api/auth/login

**Protégé (JWT) :** GET /api/auth/profile, GET|POST|PUT|DELETE /api/tasks

---

## Authentification

JWT (7 jours, sessionStorage) + bcrypt (hashage) + express-validator (validation)

---

## Configuration (.env)

```env
DB_USER=postgres
DB_PASSWORD=votre_mot_de_passe
JWT_SECRET=secret_complexe
PORT=3000
```

---

## Commandes

```bash
npm run lint / format      # Qualité code
npm run db:view / reset    # Gestion BDD  
npm run dev                # Mode dev
```
