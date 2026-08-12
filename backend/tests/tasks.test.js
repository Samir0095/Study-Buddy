import request from 'supertest';
import app from '../src/index.js';
import prisma from '../src/utils/db.js';

describe('Study Planner Task API Tests', () => {
  let token;
  let userId;
  let taskId;

  // Set up clean database state before running tests
  beforeAll(async () => {
    // Clear test tables
    await prisma.achievement.deleteMany({});
    await prisma.studySession.deleteMany({});
    await prisma.task.deleteMany({});
    await prisma.user.deleteMany({});

    // Register a test user
    const res = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Test Student',
        email: 'student@test.edu',
        password: 'password123',
      });
    
    token = res.body.token;
    userId = res.body.user.id;
  });

  afterAll(async () => {
    await prisma.achievement.deleteMany({});
    await prisma.studySession.deleteMany({});
    await prisma.task.deleteMany({});
    await prisma.user.deleteMany({});
    await prisma.$disconnect();
  });

  test('POST /api/tasks - Create Task (Success)', async () => {
    const res = await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'Study Database Transactions',
        description: 'Read Chapter 14 slides and write summary notes.',
        subject: 'DBMS',
        deadline: new Date(Date.now() + 86400000).toISOString(), // Tomorrow
        priority: 'HIGH',
        estimatedHours: 2.5,
      });

    expect(res.status).toBe(201);
    expect(res.body).toHaveProperty('id');
    expect(res.body.title).toBe('Study Database Transactions');
    expect(res.body.priority).toBe('HIGH');
    expect(res.body.estimatedHours).toBe(2.5);
    expect(res.body.isCompleted).toBe(false);

    taskId = res.body.id;
  });

  test('POST /api/tasks - Create Task (Invalid Input)', async () => {
    const res = await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: '', // Empty title
        subject: 'DBMS',
        deadline: 'invalid-date',
        priority: 'URGENT', // Invalid priority enum
        estimatedHours: -2, // Negative hours
      });

    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });

  test('GET /api/tasks - Fetch User Tasks', async () => {
    const res = await request(app)
      .get('/api/tasks')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBe(1);
    expect(res.body[0].id).toBe(taskId);
  });

  test('PUT /api/tasks/:id - Mark Task as Completed', async () => {
    const res = await request(app)
      .put(`/api/tasks/${taskId}`)
      .set('Authorization', `Bearer ${token}`)
      .send({
        isCompleted: true,
      });

    expect(res.status).toBe(200);
    expect(res.body.isCompleted).toBe(true);
  });

  test('DELETE /api/tasks/:id - Remove Task', async () => {
    const res = await request(app)
      .delete(`/api/tasks/${taskId}`)
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('message');

    // Confirm it's deleted from database
    const dbTask = await prisma.task.findUnique({ where: { id: taskId } });
    expect(dbTask).toBeNull();
  });
});
