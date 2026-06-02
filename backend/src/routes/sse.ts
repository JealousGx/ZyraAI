import { Router, Request, Response } from 'express';
import { addClient, removeClient } from '../sse/manager';

const router = Router();

router.get('/:studentId', (req: Request, res: Response) => {
  const { studentId } = req.params;

  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders();

  // Initial heartbeat so the client knows it's connected
  res.write('event: connected\ndata: {}\n\n');

  addClient(studentId, res);

  const heartbeat = setInterval(() => {
    res.write(': heartbeat\n\n');
  }, 25000);

  req.on('close', () => {
    clearInterval(heartbeat);
    removeClient(studentId, res);
  });
});

export default router;
