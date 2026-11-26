// Shared by every test file. Must be required before anything else:
// it switches to a separate test database, which is emptied between tests.

require('../config/env');

// Never the development database: its tables are dropped when the tests start
process.env.DB_NAME = process.env.TEST_DB_NAME || 'taskmate_test';
process.env.JWT_SECRET ||= 'test_secret_used_only_by_the_automated_tests';

const request = require('supertest');
const app = require('../app');
const { sequelize, syncDatabase } = require('../models');
const { createDatabaseIfMissing } = require('../database/utils/createDatabase');

const api = () => request(app);

// Once per test file: creates the database if needed, then recreates the tables
const setupDatabase = async () => {
  await createDatabaseIfMissing();
  await syncDatabase(true);
};

// Before each test: empty tables, ids starting from 1 again
const clearDatabase = () => sequelize.query('TRUNCATE TABLE tasks, users RESTART IDENTITY CASCADE');

const closeDatabase = () => sequelize.close();

let userCount = 0;

// Creates an account through the API and returns its token
const registerUser = async (overrides = {}) => {
  userCount += 1;
  const credentials = {
    username: `user${userCount}`,
    email: `user${userCount}@example.com`,
    password: 'secret123',
    ...overrides,
  };
  const res = await api().post('/api/auth/register').send(credentials).expect(201);
  return { ...res.body, credentials, auth: { Authorization: `Bearer ${res.body.token}` } };
};

module.exports = { api, setupDatabase, clearDatabase, closeDatabase, registerUser };
