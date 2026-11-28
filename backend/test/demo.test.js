const { api, setupDatabase, clearDatabase, closeDatabase, registerUser } = require('./helpers');
const { describe, it, before, beforeEach, after, afterEach } = require('node:test');
const assert = require('node:assert/strict');

describe('Online demo', () => {
  let demoUser;

  before(setupDatabase);
  beforeEach(async () => {
    await clearDatabase();
    demoUser = await registerUser(); // Created before the demo mode, like the demo data
    process.env.DEMO_MODE = 'true';
  });
  afterEach(() => delete process.env.DEMO_MODE);
  after(closeDatabase);

  it('refuses new accounts', async () => {
    const res = await api()
      .post('/api/auth/register')
      .send({ username: 'visitor', email: 'visitor@example.com', password: 'secret123' })
      .expect(403);
    assert.equal(res.body.error, 'REGISTRATION_DISABLED');
  });

  it('locks the profile and the password of the demo account', async () => {
    const profile = await api()
      .put('/api/auth/profile')
      .set(demoUser.auth)
      .send({ username: 'hacked', email: 'hacked@example.com' })
      .expect(403);
    assert.equal(profile.body.error, 'DEMO_ACCOUNT_LOCKED');

    const password = await api()
      .put('/api/auth/change-password')
      .set(demoUser.auth)
      .send({ oldPassword: 'secret123', newPassword: 'hacked123' })
      .expect(403);
    assert.equal(password.body.error, 'DEMO_ACCOUNT_LOCKED');
  });

  it('still lets visitors log in and manage tasks', async () => {
    await api().post('/api/auth/login').send(demoUser.credentials).expect(200);
    await api().post('/api/tasks').set(demoUser.auth).send({ title: 'Try the demo' }).expect(201);
  });

  it('sends the security headers', async () => {
    const res = await api().get('/api/health').expect(200);
    assert.equal(res.headers['x-content-type-options'], 'nosniff');
  });

  // Last test of the file: the attempts counter is kept until the end of the process
  it('limits login attempts in production', async () => {
    const previous = process.env.NODE_ENV;
    process.env.NODE_ENV = 'production';
    try {
      const attempt = () =>
        api().post('/api/auth/login').send({ email: 'x@example.com', password: 'wrong' });
      for (let i = 0; i < 10; i++) await attempt().expect(401);

      const blocked = await attempt().expect(429);
      assert.equal(blocked.body.error, 'TOO_MANY_ATTEMPTS');
    } finally {
      process.env.NODE_ENV = previous;
    }
  });
});
