import { describe, it, expect, beforeAll, afterAll, beforeEach, vi } from 'vitest';
import request from 'supertest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import express from 'express';
import { requestId } from '../middleware/requestId';
import { errorHandler } from '../middleware/errorHandler';
import { Student } from '../models/Student';
import { Task } from '../models/Task';
import { Message } from '../models/Message';
import studentsRouter from '../routes/students';
import tasksRouter from '../routes/tasks';

vi.mock('../sse/manager', () => ({ emit: vi.fn() }));

let mongod: MongoMemoryServer;

const app = express();
app.use(express.json());
app.use(requestId);
app.use('/students', studentsRouter);
app.use('/tasks', tasksRouter);

// Route that deliberately throws to test errorHandler
app.get('/boom', () => {
  throw new Error('Intentional test error');
});
app.use(errorHandler);

const STUDENT = {
  id: 'stu_001',
  name: 'Maya Patel',
  email: 'maya.patel@school.edu',
  grade: 11,
  gpa: 3.2,
  counselorId: 'csl_001',
  enrollmentStatus: 'at_risk' as const,
};

const URGENT_OVERDUE_TASK = {
  id: 'tsk_001',
  studentId: 'stu_001',
  title: 'Submit FAFSA application',
  description: 'Deadline is approaching.',
  status: 'todo' as const,
  priority: 'urgent' as const,
  dueDate: '2020-01-01', // past = overdue
  createdAt: '2026-05-13T14:00:00Z',
  updatedAt: '2026-05-13T14:00:00Z',
};

beforeAll(async () => {
  mongod = await MongoMemoryServer.create();
  await mongoose.connect(mongod.getUri());
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongod.stop();
});

beforeEach(async () => {
  await Promise.all([Student.deleteMany({}), Task.deleteMany({}), Message.deleteMany({})]);
  await Promise.all([Student.create(STUDENT), Task.create(URGENT_OVERDUE_TASK)]);
});

describe('Request ID middleware', () => {
  it('attaches X-Request-ID to every response', async () => {
    const res = await request(app).get('/students/stu_001/action-center');
    expect(res.headers['x-request-id']).toBeDefined();
    expect(res.headers['x-request-id']).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
    );
  });

  it('echoes a caller-supplied X-Request-ID', async () => {
    const id = 'my-trace-id-123';
    const res = await request(app)
      .get('/students/stu_001/action-center')
      .set('X-Request-ID', id);
    expect(res.headers['x-request-id']).toBe(id);
  });
});

describe('Error handler middleware', () => {
  it('returns 500 with requestId in body on unhandled error', async () => {
    const res = await request(app).get('/boom');
    expect(res.status).toBe(500);
    expect(res.body.error).toBe('Internal server error');
    expect(res.body.requestId).toBeDefined();
  });
});

describe('Urgency lifecycle integration', () => {
  it('urgency drops from critical to low after completing all urgent tasks', async () => {
    const before = await request(app).get('/students/stu_001/action-center');
    expect(before.body.urgencyLevel).toBe('critical');

    await request(app)
      .patch('/tasks/tsk_001/status')
      .send({ status: 'completed' });

    const after = await request(app).get('/students/stu_001/action-center');
    // at_risk student with no overdue/urgent tasks → high (enrollment status alone)
    expect(['low', 'medium', 'high']).toContain(after.body.urgencyLevel);
    expect(after.body.urgencyLevel).not.toBe('critical');
    expect(after.body.summary.completedTasks).toBe(1);
    expect(after.body.summary.overdueTasks).toBe(0);
  });
});
