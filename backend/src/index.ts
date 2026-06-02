import express from 'express';
import cors from 'cors';
import { connectDB } from './db/connect';
import { seedIfEmpty } from './db/seed';
import { requestId } from './middleware/requestId';
import { requestLogger } from './middleware/logger';
import { errorHandler } from './middleware/errorHandler';
import studentsRouter from './routes/students';
import tasksRouter from './routes/tasks';
import sseRouter from './routes/sse';

const app = express();
const PORT = process.env.PORT ?? 3001;

app.use(cors());
app.use(express.json());
app.use(requestId);
app.use(requestLogger);

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.use('/students', studentsRouter);
app.use('/tasks', tasksRouter);
app.use('/sse', sseRouter);

app.use((_req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

app.use(errorHandler);

async function start(): Promise<void> {
  await connectDB();
  await seedIfEmpty();
  app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
}

start().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});

export { app };
