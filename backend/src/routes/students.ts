import { Router, Request, Response } from 'express';
import { Student } from '../models/Student';
import { Task, ITask } from '../models/Task';
import { Message } from '../models/Message';

const router = Router();

function isOverdue(task: ITask): boolean {
  return task.status !== 'completed' && new Date(task.dueDate) < new Date();
}

function computeUrgency(
  overdueTasks: number,
  urgentIncomplete: number,
  unreadMessages: number,
  enrollmentStatus: string
): 'low' | 'medium' | 'high' | 'critical' {
  if (overdueTasks > 0 || (urgentIncomplete > 0 && enrollmentStatus === 'at_risk')) return 'critical';
  if (urgentIncomplete > 0 || enrollmentStatus === 'at_risk') return 'high';
  if (unreadMessages >= 2) return 'medium';
  return 'low';
}

router.get('/:id/action-center', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const student = await Student.findOne({ id }).lean();
    if (!student) return res.status(404).json({ error: 'Student not found' });

    const [studentTasks, studentMessages] = await Promise.all([
      Task.find({ studentId: id }).lean(),
      Message.find({ studentId: id }).lean(),
    ]);

    const overdueTasks = studentTasks.filter(isOverdue).length;
    const todoTasks = studentTasks.filter((t) => t.status === 'todo').length;
    const completedTasks = studentTasks.filter((t) => t.status === 'completed').length;
    const urgentIncomplete = studentTasks.filter(
      (t) => t.priority === 'urgent' && t.status !== 'completed'
    ).length;
    const unreadMessageCount = studentMessages.filter((m) => !m.read).length;

    return res.json({
      student,
      tasks: studentTasks,
      messages: studentMessages,
      urgencyLevel: computeUrgency(overdueTasks, urgentIncomplete, unreadMessageCount, student.enrollmentStatus),
      unreadMessageCount,
      summary: {
        totalTasks: studentTasks.length,
        todoTasks,
        overdueTasks,
        completedTasks,
      },
    });
  } catch (err) {
    return res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
