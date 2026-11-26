const { api, closeDatabase } = require('./helpers');
const { describe, it, after } = require('node:test');
const assert = require('node:assert/strict');

describe('API', () => {
  after(closeDatabase);

  it('answers on the health route', async () => {
    const res = await api().get('/api/health').expect(200);
    assert.deepEqual(res.body, { status: 'OK' });
  });

  it('returns ROUTE_NOT_FOUND for an unknown route', async () => {
    const res = await api().get('/api/unknown').expect(404);
    assert.equal(res.body.error, 'ROUTE_NOT_FOUND');
  });

  it('returns INVALID_JSON for a malformed body', async () => {
    const res = await api()
      .post('/api/auth/login')
      .set('Content-Type', 'application/json')
      .send('{"email": ')
      .expect(400);
    assert.equal(res.body.error, 'INVALID_JSON');
  });
});
