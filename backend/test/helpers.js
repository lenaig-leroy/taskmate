require('../config/env');

// Always the local test database: its tables are dropped, never touch a hosted one
delete process.env.DATABASE_URL;
process.env.DB_NAME = process.env.TEST_DB_NAME || 'taskmate_test';
process.env.JWT_SECRET ||= 'test_secret_used_only_by_the_automated_tests';

const request = require('supertest');
const app = require('../app');
const { sequelize, syncDatabase } = require('../models');
const { createDatabaseIfMissing } = require('../database/utils/createDatabase');

const api = () => request(app);

const setupDatabase = async () => {
  await createDatabaseIfMissing();
  await syncDatabase(true);
};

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
