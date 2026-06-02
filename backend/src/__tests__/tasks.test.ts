import { describe, it, expect, beforeAll, afterAll, beforeEach, vi } from 'vitest';
import request from 'supertest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import express from 'express';
import { Task } from '../models/Task';
import { Student } from '../models/Student';
import tasksRouter from '../routes/tasks';

// Prevent real SSE emissions in tests
vi.mock('../sse/manager', () => ({ emit: vi.fn() }));

let mongod: MongoMemoryServer;

const app = express();
app.use(express.json());
app.use('/tasks', tasksRouter);

const TASK = {
  id: 'tsk_001',
  studentId: 'stu_001',
  title: 'Submit FAFSA application',
  description: 'Deadline is approaching.',
  status: 'todo' as const,
  priority: 'urgent' as const,
  dueDate: '2026-06-05',
  createdAt: '2026-05-13T14:00:00Z',
  updatedAt: '2026-05-13T14:00:00Z',
};

const STUDENT = {
  id: 'stu_001',
  name: 'Maya Patel',
  email: 'maya.patel@school.edu',
  grade: 11,
  gpa: 3.2,
  counselorId: 'csl_001',
  enrollmentStatus: 'at_risk' as const,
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
  await Promise.all([Task.deleteMany({}), Student.deleteMany({})]);
  await Promise.all([Task.create(TASK), Student.create(STUDENT)]);
});

describe('PATCH /tasks/:taskId/status', () => {
  it('updates status and returns the task', async () => {
    const res = await request(app)
      .patch('/tasks/tsk_001/status')
      .send({ status: 'in_progress' });

    expect(res.status).toBe(200);
    expect(res.body.task.status).toBe('in_progress');
    expect(res.body.task.id).toBe('tsk_001');
  });

  it('returns 400 for invalid status value', async () => {
    const res = await request(app)
      .patch('/tasks/tsk_001/status')
      .send({ status: 'pending' }); // old status, not valid

    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/invalid enum value/i);
  });

  it('returns 400 when status field is missing', async () => {
    const res = await request(app)
      .patch('/tasks/tsk_001/status')
      .send({});

    expect(res.status).toBe(400);
  });

  it('returns 404 for unknown task', async () => {
    const res = await request(app)
      .patch('/tasks/does-not-exist/status')
      .send({ status: 'completed' });

    expect(res.status).toBe(404);
    expect(res.body.error).toBe('Task not found');
  });
});
