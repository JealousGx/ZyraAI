import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { Task } from '../models/Task';
import { Student } from '../models/Student';
import { validateBody } from '../middleware/validate';
import { emit } from '../sse/manager';

const router = Router();

const UpdateStatusSchema = z.object({
  status: z.enum(['todo', 'in_progress', 'completed']),
});

router.patch(
  '/:taskId/status',
  validateBody(UpdateStatusSchema),
  async (req: Request, res: Response) => {
    try {
      const { taskId } = req.params;
      const { status } = req.body as z.infer<typeof UpdateStatusSchema>;

      const task = await Task.findOneAndUpdate(
        { id: taskId },
        { status, updatedAt: new Date().toISOString() },
        { new: true, lean: true }
      );

      if (!task) return res.status(404).json({ error: 'Task not found' });

      // Emit SSE to all clients watching this student
      const student = await Student.findOne({ id: task.studentId }).lean();
      emit(task.studentId, 'task_updated', { task, student });

      return res.json({ task });
    } catch (err) {
      return res.status(500).json({ error: 'Internal server error' });
    }
  }
);

export default router;
