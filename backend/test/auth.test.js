const { api, setupDatabase, clearDatabase, closeDatabase, registerUser } = require('./helpers');
const { describe, it, before, beforeEach, after } = require('node:test');
const assert = require('node:assert/strict');
const jwt = require('jsonwebtoken');

describe('Authentication', () => {
  before(setupDatabase);
  beforeEach(clearDatabase);
  after(closeDatabase);

  describe('POST /api/auth/register', () => {
    it('creates an account and returns a token, never the password', async () => {
      const res = await api()
        .post('/api/auth/register')
        .send({ username: 'alice', email: 'alice@example.com', password: 'secret123' })
        .expect(201);

      assert.deepEqual(res.body.user, { id: 1, username: 'alice', email: 'alice@example.com' });
      assert.ok(res.body.token);
      assert.doesNotMatch(JSON.stringify(res.body), /secret123|password/);
    });

    it('lowercases the email but keeps dots and +tags', async () => {
      const { user } = await registerUser({ email: 'Alice.Smith+work@Gmail.com' });
      assert.equal(user.email, 'alice.smith+work@gmail.com');
    });

    it('rejects invalid fields with an error code', async () => {
      const cases = [
        [{ email: 'a@example.com', password: 'secret123' }, 'USERNAME_REQUIRED'],
        [{ username: 'al', email: 'a@example.com', password: 'secret123' }, 'USERNAME_LENGTH'],
        [{ username: 'alice', email: 'not-an-email', password: 'secret123' }, 'EMAIL_INVALID'],
        [{ username: 'alice', email: 'a@example.com', password: '123' }, 'PASSWORD_TOO_SHORT'],
      ];
      for (const [body, code] of cases) {
        const res = await api().post('/api/auth/register').send(body).expect(400);
        assert.equal(res.body.error, code);
      }
    });

    it('refuses an email or a username that is already taken', async () => {
      await registerUser({ username: 'alice', email: 'alice@example.com' });

      const sameEmail = await api()
        .post('/api/auth/register')
        .send({ username: 'other', email: 'ALICE@example.com', password: 'secret123' })
        .expect(409);
      assert.equal(sameEmail.body.error, 'EMAIL_TAKEN');

      const sameUsername = await api()
        .post('/api/auth/register')
        .send({ username: 'alice', email: 'other@example.com', password: 'secret123' })
        .expect(409);
      assert.equal(sameUsername.body.error, 'USERNAME_TAKEN');
    });
  });

  describe('POST /api/auth/login', () => {
    it('logs in with the right password, whatever the email case', async () => {
      await registerUser({ email: 'alice@example.com', password: 'secret123' });
      const res = await api()
        .post('/api/auth/login')
        .send({ email: 'Alice@Example.com', password: 'secret123' })
        .expect(200);
      assert.ok(res.body.token);
    });

    it('gives the same answer for a wrong password and an unknown email', async () => {
      await registerUser({ email: 'alice@example.com' });

      for (const email of ['alice@example.com', 'nobody@example.com']) {
        const res = await api()
          .post('/api/auth/login')
          .send({ email, password: 'wrong-password' })
          .expect(401);
        assert.equal(res.body.error, 'INVALID_CREDENTIALS');
      }
    });
  });

  describe('Protected routes', () => {
    it('require a token', async () => {
      const res = await api().get('/api/auth/profile').expect(401);
      assert.equal(res.body.error, 'TOKEN_MISSING');
    });

    it('reject an invalid token', async () => {
      const res = await api()
        .get('/api/auth/profile')
        .set('Authorization', 'Bearer not-a-real-token')
        .expect(401);
      assert.equal(res.body.error, 'TOKEN_INVALID');
    });

    it('reject an expired token', async () => {
      const { user } = await registerUser();
      const expired = jwt.sign(
        { id: user.id, exp: Math.floor(Date.now() / 1000) - 60 },
        process.env.JWT_SECRET
      );
      const res = await api()
        .get('/api/auth/profile')
        .set('Authorization', `Bearer ${expired}`)
        .expect(401);
      assert.equal(res.body.error, 'TOKEN_EXPIRED');
    });
  });

  describe('Profile', () => {
    it('returns the profile without the password', async () => {
      const { auth, user } = await registerUser();
      const res = await api().get('/api/auth/profile').set(auth).expect(200);
      assert.equal(res.body.user.email, user.email);
      assert.equal(res.body.user.password, undefined);
    });

    it("updates the profile, but not with another user's email", async () => {
      const other = await registerUser({ email: 'taken@example.com' });
      const { auth } = await registerUser();

      const res = await api()
        .put('/api/auth/profile')
        .set(auth)
        .send({ username: 'newname', email: 'new@example.com' })
        .expect(200);
      assert.equal(res.body.user.username, 'newname');

      const conflict = await api()
        .put('/api/auth/profile')
        .set(auth)
        .send({ username: 'newname', email: other.user.email })
        .expect(409);
      assert.equal(conflict.body.error, 'EMAIL_TAKEN');
    });
  });

  describe('PUT /api/auth/change-password', () => {
    it('refuses a wrong old password with a 400 (a 401 would log the user out)', async () => {
      const { auth } = await registerUser();
      const res = await api()
        .put('/api/auth/change-password')
        .set(auth)
        .send({ oldPassword: 'wrong-password', newPassword: 'newsecret' })
        .expect(400);
      assert.equal(res.body.error, 'WRONG_OLD_PASSWORD');
    });

    it('changes the password: the new one works, the old one no longer does', async () => {
      const { auth, credentials } = await registerUser({ password: 'secret123' });
      await api()
        .put('/api/auth/change-password')
        .set(auth)
        .send({ oldPassword: 'secret123', newPassword: 'newsecret' })
        .expect(200);

      const login = (password) =>
        api().post('/api/auth/login').send({ email: credentials.email, password });
      await login('newsecret').expect(200);
      await login('secret123').expect(401);
    });
  });
});
