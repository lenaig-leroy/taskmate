const { api, setupDatabase, clearDatabase, closeDatabase, registerUser } = require('./helpers');
const { describe, it, before, beforeEach, after } = require('node:test');
const assert = require('node:assert/strict');

describe('Tasks', () => {
  let alice;

  before(setupDatabase);
  beforeEach(async () => {
    await clearDatabase();
    alice = await registerUser();
  });
  after(closeDatabase);

  const createTask = (user, task) => api().post('/api/tasks').set(user.auth).send(task).expect(201);

  describe('POST /api/tasks', () => {
    it('creates a task with default values', async () => {
      const res = await createTask(alice, { title: '  Write the README  ' });
      const { task } = res.body;

      assert.equal(task.title, 'Write the README');
      assert.equal(task.status, 'todo');
      assert.equal(task.priority, 'medium');
      assert.equal(task.dueDate, null);
      assert.equal(task.user_id, alice.user.id);
    });

    it('accepts an empty due date (no due date)', async () => {
      const res = await createTask(alice, { title: 'No deadline', dueDate: '' });
      assert.equal(res.body.task.dueDate, null);
    });

    it('stores the due date as a plain date', async () => {
      const res = await createTask(alice, { title: 'Deadline', dueDate: '2026-12-24' });
      assert.equal(res.body.task.dueDate, '2026-12-24');
    });

    it('rejects invalid fields with an error code', async () => {
      const cases = [
        [{}, 'TITLE_REQUIRED'],
        [{ title: '   ' }, 'TITLE_REQUIRED'],
        [{ title: 'x'.repeat(101) }, 'TITLE_TOO_LONG'],
        [{ title: 'Task', status: 'doing' }, 'INVALID_STATUS'],
        [{ title: 'Task', priority: 'urgent' }, 'INVALID_PRIORITY'],
        [{ title: 'Task', dueDate: 'tomorrow' }, 'INVALID_DATE'],
      ];
      for (const [body, code] of cases) {
        const res = await api().post('/api/tasks').set(alice.auth).send(body).expect(400);
        assert.equal(res.body.error, code, `for ${JSON.stringify(body)}`);
      }
    });
  });

  describe('GET /api/tasks', () => {
    it("returns the user's tasks, newest first", async () => {
      await createTask(alice, { title: 'First' });
      await createTask(alice, { title: 'Second' });

      const res = await api().get('/api/tasks').set(alice.auth).expect(200);
      assert.deepEqual(
        res.body.tasks.map((t) => t.title),
        ['Second', 'First']
      );
    });

    it('returns BAD_REQUEST for an id that is not a number', async () => {
      const res = await api().get('/api/tasks/abc').set(alice.auth).expect(400);
      assert.equal(res.body.error, 'BAD_REQUEST');
    });
  });

  describe('PUT /api/tasks/:id', () => {
    it('only changes the fields that are sent', async () => {
      const { task } = (
        await createTask(alice, { title: 'Task', priority: 'high', dueDate: '2026-12-24' })
      ).body;

      const res = await api()
        .put(`/api/tasks/${task.id}`)
        .set(alice.auth)
        .send({ status: 'done' })
        .expect(200);

      assert.equal(res.body.task.status, 'done');
      assert.equal(res.body.task.title, 'Task');
      assert.equal(res.body.task.priority, 'high');
      assert.equal(res.body.task.dueDate, '2026-12-24');
    });

    it('removes the due date when an empty string is sent', async () => {
      const { task } = (await createTask(alice, { title: 'Task', dueDate: '2026-12-24' })).body;
      const res = await api()
        .put(`/api/tasks/${task.id}`)
        .set(alice.auth)
        .send({ dueDate: '' })
        .expect(200);
      assert.equal(res.body.task.dueDate, null);
    });
  });

  describe('DELETE /api/tasks/:id', () => {
    it('deletes the task', async () => {
      const { task } = (await createTask(alice, { title: 'Task' })).body;
      await api().delete(`/api/tasks/${task.id}`).set(alice.auth).expect(200);

      const res = await api().get(`/api/tasks/${task.id}`).set(alice.auth).expect(404);
      assert.equal(res.body.error, 'TASK_NOT_FOUND');
    });
  });

  describe('Isolation between users', () => {
    it("never shows, changes or deletes another user's task", async () => {
      const { task } = (await createTask(alice, { title: "Alice's task" })).body;
      const bob = await registerUser();

      const list = await api().get('/api/tasks').set(bob.auth).expect(200);
      assert.deepEqual(list.body.tasks, []);

      // 404 rather than 403: Bob can't even tell that the task exists
      await api().get(`/api/tasks/${task.id}`).set(bob.auth).expect(404);
      await api().put(`/api/tasks/${task.id}`).set(bob.auth).send({ status: 'done' }).expect(404);
      await api().delete(`/api/tasks/${task.id}`).set(bob.auth).expect(404);

      const unchanged = await api().get(`/api/tasks/${task.id}`).set(alice.auth).expect(200);
      assert.equal(unchanged.body.task.status, 'todo');
    });
  });
});
