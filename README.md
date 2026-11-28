# TaskMate

English | [Français](README.fr.md)

A full-stack task manager: create, prioritize and track your tasks.

**Online demo: <https://taskmate-i4un.onrender.com>** (the free server sleeps when nobody uses it: the first page can take up to a minute to load; the demo data is reset every night).

<p align="center">
  <img src="src/assets/mock-up.png" alt="TaskMate task page on a mobile phone" width="300" />
</p>

## Contents

- [Features](#features)
- [Tech stack](#tech-stack)
- [Getting started](#getting-started)
- [Demo accounts](#demo-accounts)
- [Scripts](#scripts)
- [Project structure](#project-structure)
- [Design](#design)
- [Documentation](#documentation)
- [License](#license)

## Features

- **Accounts**: sign up, log in, edit your profile, change your password
- **Tasks**: create, edit, delete, mark as done, with a priority and an optional due date
- **Filters and search**: all / to do / done, search by title
- **French and English**: FR | EN switch, browser language detected on the first visit, choice remembered
- **Responsive**: designed for mobile and desktop
- **Secure by default**: bcrypt-hashed passwords, JWT authentication, input validation, users only see their own tasks

## Tech stack

| Layer    | Technologies                                                              |
| -------- | ------------------------------------------------------------------------- |
| Frontend | Angular 22, TypeScript, RxJS, ngx-translate, Bootstrap 5                  |
| Backend  | Node.js 26, Express 5, Sequelize, express-validator, JWT, bcrypt          |
| Database | PostgreSQL                                                                |
| Tests    | node:test + supertest, Vitest, Playwright (end-to-end, visual regression) |
| DevOps   | Docker, Docker Compose, GitHub Actions (CI), ESLint, Prettier             |

## Getting started

### With Docker (quickest)

Only [Docker Desktop](https://www.docker.com/products/docker-desktop/) is needed:

```bash
git clone https://github.com/lenaig-leroy/taskmate.git
cd taskmate
docker compose up --build
```

Then open <http://localhost:8080>. The database, the API and the app each run in their own container; the demo data is created on the first start.

### Without Docker

#### Prerequisites

- [Node.js](https://nodejs.org/) 26 or later (see `.nvmrc`)
- [PostgreSQL](https://www.postgresql.org/download/) 12 or later, running

#### Installation

```bash
git clone https://github.com/lenaig-leroy/taskmate.git
cd taskmate

# Backend
cd backend
cp .env.example .env    # then fill in your PostgreSQL credentials and a JWT secret
npm install
npm run db:setup        # creates the database
npm run db:seed         # creates the tables and the demo data
cd ..

# Frontend
npm install
```

#### Run

The backend and the frontend run in **two terminals**. Start the backend first.

```bash
# Terminal 1
cd backend
npm run dev             # API on http://localhost:3000
```

```bash
# Terminal 2 (project root)
npm start               # App on http://localhost:4200
```

Then open <http://localhost:4200>.

## Demo accounts

| Email              | Password |
| ------------------ | -------- |
| `john@example.com` | `secret` |
| `mary@example.com` | `secret` |

## Scripts

**Backend** (in `backend/`)

| Command            | Description                                    |
| ------------------ | ---------------------------------------------- |
| `npm start`        | Start the API                                  |
| `npm run dev`      | Start the API and restart it on file changes   |
| `npm run db:setup` | Create the database                            |
| `npm run db:seed`  | Create the tables and insert the demo data     |
| `npm run db:reset` | **Delete all data** and recreate the demo data |
| `npm run db:view`  | Print the users and tasks                      |
| `npm test`         | Run the API tests (separate test database)     |

**Frontend** (project root)

| Command          | Description                            |
| ---------------- | -------------------------------------- |
| `npm start`      | Start the app in development mode      |
| `npm run build`  | Production build                       |
| `npm test`       | Run the frontend unit tests (Vitest)   |
| `npm run e2e`    | Run the end-to-end tests (Playwright)  |
| `npm run lint`   | Lint the frontend and the backend      |
| `npm run format` | Format the whole project with Prettier |

## Project structure

```text
backend/                 Express REST API
├── config/              Environment variables, database connection
├── controllers/         Request handling
├── database/            setup, seed, reset and view scripts
├── middlewares/         Authentication, validation, error handling
├── models/              Sequelize models (User, Task)
├── routes/              API endpoints
├── services/            Business logic
├── test/                API tests (node:test + supertest)
├── app.js               Express app: middlewares, routes, error handling
├── errors.js            API error codes
└── server.js            Entry point: database connection, then startup

src/                     Angular application
├── app/
│   ├── auth/            Login, sign-up, profile, auth service and guard
│   ├── components/      Navbar, footer, task page, list, form, dialog
│   ├── home/            Home page
│   ├── interceptors/    JWT and error handling
│   ├── models/          TypeScript interfaces
│   └── services/        API calls, language
└── assets/i18n/         Translations (en.json, fr.json)

docs/                    Technical documentation
```

## Design

The interface was designed before development. Home page mockup:

<p align="center">
  <img src="src/assets/maquette.png" alt="Home page mockup" width="700" />
</p>

## Documentation

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for the architecture, the database schema, the REST API, the error codes and the internationalization.

## License

© 2026 Lenaïg Leroy. All rights reserved. The code is published to be read, not to be reused.
