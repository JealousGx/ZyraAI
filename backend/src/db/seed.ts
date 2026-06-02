import { connectDB, disconnectDB } from './connect';
import { Student } from '../models/Student';
import { Task } from '../models/Task';
import { Message } from '../models/Message';
import { students, tasks, messages } from '../data/mockData';

export async function seedIfEmpty(): Promise<void> {
  const count = await Student.countDocuments();
  if (count > 0) return;

  await Promise.all([
    Student.insertMany(students),
    Task.insertMany(tasks),
    Message.insertMany(messages),
  ]);
  console.log('Database seeded with mock data');
}

// Run directly: pnpm seed
if (require.main === module) {
  connectDB()
    .then(async () => {
      await Promise.all([
        Student.deleteMany({}),
        Task.deleteMany({}),
        Message.deleteMany({}),
      ]);
      await Promise.all([
        Student.insertMany(students),
        Task.insertMany(tasks),
        Message.insertMany(messages),
      ]);
      console.log('Seed complete');
    })
    .then(() => disconnectDB())
    .catch((err) => {
      console.error('Seed failed:', err);
      process.exit(1);
    });
}
