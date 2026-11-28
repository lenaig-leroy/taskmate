# TaskMate – Architecture

Technical overview of TaskMate. For installation, see the [README](../README.md).

## Contents

- [Overview](#overview)
- [Backend](#backend)
- [Database](#database)
- [REST API](#rest-api)
- [Error codes](#error-codes)
- [Authentication](#authentication)
- [Frontend](#frontend)
- [Internationalization (FR/EN)](#internationalization-fren)
- [Tests](#tests)
- [Online demo](#online-demo)
- [Docker](#docker)
- [Code quality](#code-quality)

## Overview

```text
┌──────────────────────┐   HTTP + JSON (JWT)   ┌──────────────────────┐   SQL   ┌────────────┐
│  Angular 22 (SPA)    │ ────────────────────▶ │  Express 5 REST API  │ ──────▶ │ PostgreSQL │
│  localhost:4200      │ ◀──────────────────── │  localhost:3000/api  │ ◀────── │            │
└──────────────────────┘                       └──────────────────────┘         └────────────┘
```

The frontend and the backend are two separate applications that only talk through the REST API. The API never sends user-facing sentences: it sends error codes, and the frontend displays them in the user's language.

## Backend

Node.js 26, Express 5, Sequelize 6 (ORM), express-validator, JSON Web Tokens, bcrypt.

### Layers

```text
Route → Middlewares (auth, validation) → Controller → Service → Model → PostgreSQL
                                                         │
                         errors thrown anywhere ─────────┴──▶ errorHandler → { "error": "<CODE>" }
```

| Folder / file  | Responsibility                                                                    |
| -------------- | --------------------------------------------------------------------------------- |
| `app.js`       | Express app: middlewares, routes, error handling (imported by the tests)          |
| `server.js`    | Entry point: checks the environment, connects to the database, starts the server  |
| `config/`      | Environment variables (loaded and checked once), database connection              |
| `routes/`      | Endpoints and the middlewares applied to each of them                             |
| `middlewares/` | JWT check, input validation, centralized error handling                           |
| `controllers/` | Read the request, call a service, send the response                               |
| `services/`    | Business logic (password hashing, ownership checks, partial updates...)           |
| `models/`      | Sequelize models, associations, and `taskValues.js` (allowed statuses/priorities) |
| `errors.js`    | Every error code returned by the API                                              |
| `database/`    | `setup`, `seed`, `reset` and `view` scripts                                       |
| `test/`        | API tests                                                                         |

### Design choices

- **No `try/catch` in controllers.** Express 5 forwards errors thrown in `async` handlers to the error middleware.
- **Single sources of truth.** The allowed task values (`models/taskValues.js`) and the error codes (`errors.js`) are each defined once and reused by models, validators and services.
- **Fail fast.** The server refuses to start if a required environment variable is missing, or in production if `JWT_SECRET` is weak (example value or shorter than 32 characters).
- **No leaks.** Unexpected errors are logged on the server and answered with a generic `SERVER_ERROR`. The `User` model removes the password hash from any JSON it is serialized to.

## Database

Two tables, created from the Sequelize models (`snake_case` columns).

**`users`**

| Column                     | Type         | Notes              |
| -------------------------- | ------------ | ------------------ |
| `id`                       | integer      | Primary key        |
| `username`                 | varchar(50)  | Unique, 3–50 chars |
| `email`                    | varchar(100) | Unique             |
| `password`                 | varchar(255) | bcrypt hash        |
| `created_at`, `updated_at` | timestamp    |                    |

**`tasks`**

| Column                     | Type         | Notes                               |
| -------------------------- | ------------ | ----------------------------------- |
| `id`                       | integer      | Primary key                         |
| `user_id`                  | integer      | Foreign key → `users.id`, cascade   |
| `title`                    | varchar(100) | Required                            |
| `description`              | text         | Optional                            |
| `status`                   | enum         | `todo` (default) or `done`          |
| `priority`                 | enum         | `low`, `medium` (default) or `high` |
| `due_date`                 | date         | Optional                            |
| `created_at`, `updated_at` | timestamp    |                                     |

A user has many tasks; deleting a user deletes their tasks. Every task query is filtered by `user_id`, so a user can never read or change someone else's tasks.

**Index**: `tasks (user_id, created_at)` matches the main query (a user's tasks, newest first). PostgreSQL does not index foreign keys automatically.

**Emails** are trimmed and lowercased before being stored or compared, so `Alice@Example.com` and `alice@example.com` are the same account.

## REST API

Base URL: `http://localhost:3000/api`. Authenticated routes expect an `Authorization: Bearer <token>` header.

| Method   | Endpoint                | Auth | Description                            |
| -------- | ----------------------- | ---- | -------------------------------------- |
| `GET`    | `/health`               |      | Health check                           |
| `POST`   | `/auth/register`        |      | Create an account, returns a JWT       |
| `POST`   | `/auth/login`           |      | Log in, returns a JWT                  |
| `GET`    | `/auth/profile`         | JWT  | Current user                           |
| `PUT`    | `/auth/profile`         | JWT  | Update username and email              |
| `PUT`    | `/auth/change-password` | JWT  | Change password (current one required) |
| `GET`    | `/tasks`                | JWT  | List the user's tasks, newest first    |
| `GET`    | `/tasks/:id`            | JWT  | Get one task                           |
| `POST`   | `/tasks`                | JWT  | Create a task                          |
| `PUT`    | `/tasks/:id`            | JWT  | Update a task (partial)                |
| `DELETE` | `/tasks/:id`            | JWT  | Delete a task                          |

Example:

```http
POST /api/tasks
Authorization: Bearer <token>
Content-Type: application/json

{ "title": "Prepare the demo", "priority": "high", "dueDate": "2026-12-01" }
```

```json
{
  "message": "Task created",
  "task": {
    "id": 12,
    "user_id": 1,
    "title": "Prepare the demo",
    "description": "",
    "status": "todo",
    "priority": "high",
    "dueDate": "2026-12-01",
    "createdAt": "...",
    "updatedAt": "..."
  }
}
```

## Error codes

Errors are always returned as `{ "error": "<CODE>" }` with the matching HTTP status. The full list is in [`backend/errors.js`](../backend/errors.js).

| Status | Codes                                                                                                                                                                                                                                                                                                        |
| ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 400    | `USERNAME_REQUIRED`, `USERNAME_LENGTH`, `EMAIL_REQUIRED`, `EMAIL_INVALID`, `PASSWORD_REQUIRED`, `PASSWORD_TOO_SHORT`, `OLD_PASSWORD_REQUIRED`, `WRONG_OLD_PASSWORD`, `TITLE_REQUIRED`, `TITLE_TOO_LONG`, `INVALID_STATUS`, `INVALID_PRIORITY`, `INVALID_DATE`, `INVALID_DATA`, `INVALID_JSON`, `BAD_REQUEST` |
| 401    | `INVALID_CREDENTIALS`, `TOKEN_MISSING`, `TOKEN_INVALID`, `TOKEN_EXPIRED`                                                                                                                                                                                                                                     |
| 404    | `USER_NOT_FOUND`, `TASK_NOT_FOUND`, `ROUTE_NOT_FOUND`                                                                                                                                                                                                                                                        |
| 409    | `EMAIL_TAKEN`, `USERNAME_TAKEN`, `CONFLICT`                                                                                                                                                                                                                                                                  |
| 500    | `SERVER_ERROR`                                                                                                                                                                                                                                                                                               |

A wrong current password returns **400**, not 401: the user is authenticated, only the input is wrong, and a 401 would log them out on the frontend.

## Authentication

- **Passwords** are hashed with bcrypt (10 rounds) and never sent back by the API.
- **JWT** signed with `JWT_SECRET`, valid for 7 days. It holds the user's id, username and email.
- **Frontend session** stored in `sessionStorage` (it ends when the tab is closed). An HTTP interceptor adds the token to every API request.
- **Expired or invalid session**: when an authenticated request gets a 401, the frontend logs the user out and redirects to the login page with a message.

## Frontend

Angular 22 with standalone components, **signals** (`signal`, `computed`, `linkedSignal`, `input()`, `output()`), `OnPush` change detection on every component and **no zone.js** (zoneless), `inject()`, the built-in control flow (`@if`, `@for`), typed reactive forms (login, sign-up) and template-driven forms (task form, profile). Styling with Bootstrap 5 (only the modules in use, see `src/bootstrap.scss`) and component CSS. Icons are Font Awesome SVGs, imported one by one.

Styles:

- **Color palette** defined once as CSS variables in `src/styles.css` (`--color-primary`, `--color-accent`, `--color-error`...) and used by every component.
- **Shared styles**: the main button (`.btn-main`) is global; the login and sign-up pages share `auth/auth-form.css`, and both dialogs share `components/modal.css`. Each component only adds what differs.
- **Contrast**: every text color meets WCAG AA (at least 4.5:1) on the backgrounds it is used on, hover states included: dark text on the orange buttons, a lighter orange (`--color-accent-on-dark`) on the dark blue navbar.
- **Reduced motion**: animations and transitions are turned off when the operating system asks for it (`prefers-reduced-motion`).

| Folder (`src/app/`) | Content                                                                            |
| ------------------- | ---------------------------------------------------------------------------------- |
| `auth/`             | Login, register and profile pages, `AuthService`, `authGuard` and `guestGuard`     |
| `components/`       | Navbar, footer, task page (`task-manager`), list, form, confirmation dialog        |
| `home/`             | Home page                                                                          |
| `interceptors/`     | Adds the JWT; turns HTTP errors into translation keys and handles expired sessions |
| `models/`           | `Task` and `User` interfaces, task values                                          |
| `services/`         | `TaskService` (API calls), `LanguageService` (FR/EN), `PageTitleStrategy`          |

Notable behaviors:

- **Signals everywhere**: the session lives in `AuthService` signals, so the navbar and the pages update as soon as the user logs in or out; the filtered task list and the task count are `computed()` from the tasks, the status filter and the search.

- **Optimistic update** when a task is checked: the UI changes right away and is rolled back if the API call fails.
- **No lost input**: if saving a task fails, the dialog stays open with the error and the user's input.
- **No double submissions**: buttons are disabled while a request is pending.
- **No mutation of `@Input()` data**: child components emit copies, the task page owns the state.
- **Route guards**: `authGuard` sends logged-out users to the login page, `guestGuard` sends logged-in users from the login and sign-up pages to their tasks.
- **Tab titles**: each route declares a translation key, turned into "My tasks · TaskMate" by a custom `TitleStrategy`.

Accessibility:

- Dialogs have `role="dialog"` / `role="alertdialog"`, close with **Escape**, and give the focus back to the element that opened them.
- The task form focuses its title field; the delete dialog focuses **Cancel**, so pressing Enter by reflex deletes nothing.
- Inputs without a visible label have a translated `aria-label`; toggle buttons expose `aria-pressed`, pending buttons `aria-busy`.
- **Structure**: one `<h1>` per page, task titles in `<h2>`, the task list is a real list (`<ul>`), due dates are `<time>` elements, and a skip link lets keyboard users jump over the navbar.
- **Forms**: validation errors are linked to their field (`aria-invalid`, `aria-describedby`), and `autocomplete` tells password managers which field is which.
- **Context for screen readers**: the edit and delete buttons name their task ("Delete “Write the README”"), and the task count is announced when a filter or a search changes it.

## Internationalization (FR/EN)

Built with [ngx-translate](https://github.com/ngx-translate/core).

- **Translations**: `src/assets/i18n/en.json` and `fr.json`, grouped by screen (`nav`, `login`, `tasks`...). Only the current language is downloaded.
- **Language choice** (`LanguageService`): the user's last choice (`localStorage`), otherwise the browser language, otherwise English. The FR | EN switch in the navbar is always visible.
- **No flash of untranslated keys**: an app initializer waits for the translations before displaying the app.
- **Locale-aware output**: dates follow the language (`Nov 21, 2026` / `21 nov. 2026`), plurals use `Intl.PluralRules` (French uses the singular for 0), and `<html lang>` is kept in sync.
- **API errors**: the error interceptor turns a code into a key (`EMAIL_TAKEN` → `apiErrors.EMAIL_TAKEN`). Unknown codes fall back to a generic message for the HTTP status.

To add a language: create `src/assets/i18n/<lang>.json` with the same keys, then add the language to `LANGUAGES` in `language.service.ts`.

## Tests

### API (`backend/test/`)

Integration tests: each test sends real HTTP requests to the Express app and checks the responses, down to a real PostgreSQL database.

- **Tools**: the Node.js test runner (`node:test`, no framework to install) and **supertest**, which calls the app without starting a server (hence the split between `app.js` and `server.js`).
- **Separate database**: `taskmate_test` (or `TEST_DB_NAME`), created if missing. Its tables are recreated when a test file starts and emptied before each test, so every test starts from a clean state. The development database is never used.
- **One file at a time** (`--test-concurrency=1`): the test files share the same database.
- **What is covered**: sign-up and login (passwords never returned, emails lowercased but dots and `+tags` kept, duplicates), JWT checks (missing, invalid, expired), profile and password change, task validation, partial updates, and isolation between users.

```bash
cd backend
npm test
```

### Frontend (`src/**/*.spec.ts`)

Unit tests, next to the code they test. The API is replaced by test doubles: no backend needed.

- **Tools**: **Vitest** through the Angular CLI (`@angular/build:unit-test`, the default since Angular 21), **jsdom** as the browser environment, and Angular's `TestBed` and `HttpTestingController`.
- **What is covered**: the session (`AuthService`), the route guards, both HTTP interceptors (JWT header, error codes turned into translation keys, logout on an expired session), the language choice, and the main components: filters and search, list updates without reloading, optimistic toggle with rollback, plural rules per language, the task form (validation, editing a copy, input kept on a server error) and the confirmation dialog (focus, Escape, busy state).

```bash
npm test             # run once
npm run test:watch   # re-run on every change
```

### End-to-end (`e2e/`)

A real browser (Chromium, driven by **Playwright**) uses the app like a visitor would, with the real API and a real database. Every test runs twice: on a desktop screen and on a phone (Pixel 7).

- **Isolated servers**: Playwright starts the API on port 3100 and the app on port 4300 (`ng serve --configuration e2e`), with a separate database (`taskmate_e2e`) reset with the demo data before every run. `npm start` and `npm run dev` can keep running.
- **Independent tests**: each test that changes data creates its own account through the API. The demo account is only read.
- **What is covered**: login, sign-up, logout, route guards, invalid session, creating / editing / completing / deleting a task (checked again after a reload, so it was saved), validation, Escape, filters and search, language detection and switch, tab titles, 404 page, skip link, error messages linked to their field, task buttons named after their task.
- **Visual regression**: 8 screens are compared with reference screenshots (`e2e/visual.spec.ts-snapshots/`), with no tolerance on colors and at most 30 differing pixels (the smoothing of rounded corners varies slightly between runs). Due dates are made invisible and the browser date is frozen. Fonts render differently on each operating system: the reference images are made on Windows, so the comparison only runs locally, and the CI only runs the navigation of these tests.

```bash
npm run e2e                      # run the end-to-end tests
npm run e2e:ui                   # interactive mode: watch each step in the browser
npm run e2e:update-screenshots   # after an intended visual change, then check the new images
```

## Online demo

The online version is a shared demo, set by environment variables (see `backend/.env.example`):

| Variable              | Effect                                                                                                                                                      |
| --------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `DEMO_MODE=true`      | Sign-up is refused (`REGISTRATION_DISABLED`), and the profile and password of the demo account can't be changed (`DEMO_ACCOUNT_LOCKED`)                     |
| `DATABASE_URL`        | Hosted database (Neon): one URL instead of the `DB_*` variables, encrypted connection (SSL)                                                                 |
| `CORS_ORIGIN`         | Only the app's own address may call the API                                                                                                                 |
| `NODE_ENV=production` | Login and sign-up limited to 10 attempts per IP address every 15 minutes (`TOO_MANY_ATTEMPTS`), and the host's proxy is trusted to read the real IP address |

The API also sends the standard security headers (helmet). On the app side, the production build (`environment.prod.ts`) shows the demo account on the login page with a button that fills the form, hides sign-up and locks the profile form. The free API server sleeps after 15 minutes without visits: when a request takes more than 3 seconds, a banner explains that the server is starting (`slowRequestInterceptor`).

Hosting, all on free plans:

| Part          | Host                              | Notes                                                                                    |
| ------------- | --------------------------------- | ---------------------------------------------------------------------------------------- |
| App           | Render, static site               | Built with `npm run build`; every path is rewritten to `/index.html` for Angular routing |
| API           | Render, web service               | Built from `backend/Dockerfile`                                                          |
| Database      | Neon (PostgreSQL)                 | Reached through `DATABASE_URL`                                                           |
| Nightly reset | GitHub Actions (`reset-demo.yml`) | Runs `npm run db:reset` at 3:00 UTC, with the `DATABASE_URL` repository secret           |

Both Render services redeploy on every push to `main`, once the CI checks have passed.

## Docker

`docker compose up --build` runs the whole app in three containers:

| Container | Image                                                                          | Role                                                                                  |
| --------- | ------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------- |
| `db`      | `postgres:18-alpine`                                                           | Database, stored in a Docker volume (`db-data`)                                       |
| `api`     | `backend/Dockerfile` (Node.js 26, production dependencies only, non-root user) | Creates the tables and the demo data on the first start, then runs the API            |
| `web`     | `Dockerfile` (two stages: Node.js builds the app, nginx serves it)             | Serves the app on port 8080 and forwards `/api` to the `api` container (`nginx.conf`) |

The app and the API share the same address, so the Docker build of the app calls `/api` (`environment.docker.ts`) and no CORS is involved. The CI builds both images on every pull request.

## Code quality

- **Continuous integration** (`.github/workflows/ci.yml`): on every pull request and every push to `main`, GitHub Actions runs three jobs in parallel. The frontend job runs the linter, the Prettier check, the unit tests and the production build. The API job starts a throwaway PostgreSQL 18 database and runs the integration tests. The end-to-end job does the same, then runs the Playwright tests; when they fail, the report is kept for 7 days. A pull request whose checks fail should not be merged.
- **ESLint** (with `typescript-eslint`) and **Prettier** for the whole repository: `npm run lint`, `npm run format`. In the backend, `no-undef` catches variables used without being declared (TypeScript does it for the frontend).
- **Line endings** normalized to LF by `.gitattributes`.
- **Node.js and npm versions** declared in `.nvmrc` (Node 26) and in the `engines` field of both `package.json` files (npm 11 or later, bundled with Node 26: older versions write incomplete lock files).
