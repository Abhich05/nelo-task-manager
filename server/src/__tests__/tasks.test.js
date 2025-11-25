import request from 'supertest';
import { app } from '../index.js';
import { initializeDatabase, closeDatabase } from '../database/init.js';

describe('Tasks API', () => {
  let token;
  let taskId;

  beforeAll(async () => {
    process.env.DATABASE_PATH = ':memory:';
    process.env.JWT_SECRET = 'test-secret';
    await initializeDatabase();

    // Create a test user and get token
    const registerRes = await request(app)
      .post('/api/auth/register')
      .send({
        email: 'tasks@example.com',
        password: 'password123',
        name: 'Tasks User'
      });
    token = registerRes.body.token;
  });

  afterAll(() => {
    closeDatabase();
  });

  describe('POST /api/tasks', () => {
    it('should create a new task', async () => {
      const res = await request(app)
        .post('/api/tasks')
        .set('Authorization', `Bearer ${token}`)
        .send({
          title: 'Test Task',
          description: 'Test Description',
          priority: 'high'
        });

      expect(res.status).toBe(201);
      expect(res.body.task).toHaveProperty('title', 'Test Task');
      expect(res.body.task).toHaveProperty('description', 'Test Description');
      expect(res.body.task).toHaveProperty('priority', 'high');
      expect(res.body.task).toHaveProperty('status', 'pending');
      
      taskId = res.body.task.id;
    });

    it('should return 400 for missing title', async () => {
      const res = await request(app)
        .post('/api/tasks')
        .set('Authorization', `Bearer ${token}`)
        .send({
          description: 'No title task'
        });

      expect(res.status).toBe(400);
    });

    it('should return 401 without authentication', async () => {
      const res = await request(app)
        .post('/api/tasks')
        .send({
          title: 'Unauthorized Task'
        });

      expect(res.status).toBe(401);
    });
  });

  describe('GET /api/tasks', () => {
    it('should return list of tasks', async () => {
      const res = await request(app)
        .get('/api/tasks')
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(200);
      expect(Array.isArray(res.body.tasks)).toBe(true);
      expect(res.body.tasks.length).toBeGreaterThan(0);
    });

    it('should filter tasks by status', async () => {
      const res = await request(app)
        .get('/api/tasks?status=pending')
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(200);
      res.body.tasks.forEach(task => {
        expect(task.status).toBe('pending');
      });
    });

    it('should filter tasks by priority', async () => {
      const res = await request(app)
        .get('/api/tasks?priority=high')
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(200);
      res.body.tasks.forEach(task => {
        expect(task.priority).toBe('high');
      });
    });

    it('should search tasks by title', async () => {
      const res = await request(app)
        .get('/api/tasks?search=Test')
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(200);
      expect(res.body.tasks.some(task => task.title.includes('Test'))).toBe(true);
    });
  });

  describe('GET /api/tasks/:id', () => {
    it('should return a specific task', async () => {
      const res = await request(app)
        .get(`/api/tasks/${taskId}`)
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(200);
      expect(res.body.task).toHaveProperty('id', taskId);
    });

    it('should return 404 for non-existent task', async () => {
      const res = await request(app)
        .get('/api/tasks/non-existent-id')
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(404);
    });
  });

  describe('PUT /api/tasks/:id', () => {
    it('should update a task', async () => {
      const res = await request(app)
        .put(`/api/tasks/${taskId}`)
        .set('Authorization', `Bearer ${token}`)
        .send({
          title: 'Updated Task',
          status: 'in_progress'
        });

      expect(res.status).toBe(200);
      expect(res.body.task).toHaveProperty('title', 'Updated Task');
      expect(res.body.task).toHaveProperty('status', 'in_progress');
    });

    it('should return 404 for non-existent task', async () => {
      const res = await request(app)
        .put('/api/tasks/non-existent-id')
        .set('Authorization', `Bearer ${token}`)
        .send({
          title: 'Updated Task'
        });

      expect(res.status).toBe(404);
    });
  });

  describe('PATCH /api/tasks/:id/toggle', () => {
    it('should toggle task status', async () => {
      // First get current status
      const getRes = await request(app)
        .get(`/api/tasks/${taskId}`)
        .set('Authorization', `Bearer ${token}`);
      
      const currentStatus = getRes.body.task.status;

      // Toggle status
      const res = await request(app)
        .patch(`/api/tasks/${taskId}/toggle`)
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(200);
      expect(res.body.task.status).not.toBe(currentStatus);
    });
  });

  describe('DELETE /api/tasks/:id', () => {
    it('should delete a task', async () => {
      // Create a task to delete
      const createRes = await request(app)
        .post('/api/tasks')
        .set('Authorization', `Bearer ${token}`)
        .send({
          title: 'Task to Delete'
        });

      const deleteTaskId = createRes.body.task.id;

      const res = await request(app)
        .delete(`/api/tasks/${deleteTaskId}`)
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(200);

      // Verify task is deleted
      const getRes = await request(app)
        .get(`/api/tasks/${deleteTaskId}`)
        .set('Authorization', `Bearer ${token}`);

      expect(getRes.status).toBe(404);
    });

    it('should return 404 for non-existent task', async () => {
      const res = await request(app)
        .delete('/api/tasks/non-existent-id')
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(404);
    });
  });
});
