import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import request from 'supertest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import express from 'express';
import { Student } from '../models/Student';
import { Task } from '../models/Task';
import { Message } from '../models/Message';
import studentsRouter from '../routes/students';

let mongod: MongoMemoryServer;

const app = express();
app.use(express.json());
app.use('/students', studentsRouter);

const STUDENT = {
  id: 'stu_001',
  name: 'Maya Patel',
  email: 'maya.patel@school.edu',
  grade: 11,
  gpa: 3.2,
  counselorId: 'csl_001',
  enrollmentStatus: 'at_risk' as const,
};

const TASK = {
  id: 'tsk_001',
  studentId: 'stu_001',
  title: 'Submit FAFSA application',
  description: 'Deadline is approaching.',
  status: 'todo' as const,
  priority: 'urgent' as const,
  dueDate: '2020-01-01', // past date = overdue
  createdAt: '2026-05-13T14:00:00Z',
  updatedAt: '2026-05-13T14:00:00Z',
};

const MESSAGE = {
  id: 'msg_001',
  studentId: 'stu_001',
  from: 'Mrs. Thompson',
  subject: 'Missing assignments',
  preview: 'Maya has not submitted...',
  read: false,
  receivedAt: '2026-05-30T08:30:00Z',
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
  await Promise.all([
    Student.deleteMany({}),
    Task.deleteMany({}),
    Message.deleteMany({}),
  ]);
  await Promise.all([
    Student.create(STUDENT),
    Task.create(TASK),
    Message.create(MESSAGE),
  ]);
});

describe('GET /students/:id/action-center', () => {
  it('returns 200 with correct shape for a known student', async () => {
    const res = await request(app).get('/students/stu_001/action-center');

    expect(res.status).toBe(200);
    expect(res.body.student.id).toBe('stu_001');
    expect(res.body.tasks).toHaveLength(1);
    expect(res.body.messages).toHaveLength(1);
    expect(res.body.unreadMessageCount).toBe(1);
    expect(res.body.summary.totalTasks).toBe(1);
  });

  it('computes overdue tasks correctly', async () => {
    const res = await request(app).get('/students/stu_001/action-center');

    expect(res.status).toBe(200);
    // TASK has dueDate in 2020 and status 'todo' → overdue
    expect(res.body.summary.overdueTasks).toBe(1);
  });

  it('returns critical urgency for at_risk student with overdue urgent task', async () => {
    const res = await request(app).get('/students/stu_001/action-center');
    expect(res.body.urgencyLevel).toBe('critical');
  });

  it('returns 404 for unknown student', async () => {
    const res = await request(app).get('/students/unknown/action-center');
    expect(res.status).toBe(404);
    expect(res.body.error).toBe('Student not found');
  });
});
