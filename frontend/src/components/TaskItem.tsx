import { Task, TaskStatus, TaskPriority } from '../types';

const PRIORITY_STYLE: Record<TaskPriority, { bg: string; color: string; label: string }> = {
  urgent: { bg: '#fef2f2', color: '#ef4444', label: 'Urgent' },
  high:   { bg: '#fff7ed', color: '#f97316', label: 'High' },
  medium: { bg: '#fefce8', color: '#ca8a04', label: 'Medium' },
  low:    { bg: '#f0fdf4', color: '#16a34a', label: 'Low' },
};

const STATUS_STYLE: Record<TaskStatus, { bg: string; color: string; label: string }> = {
  todo:        { bg: '#f1f5f9', color: '#475569', label: 'To Do' },
  in_progress: { bg: '#eff6ff', color: '#2563eb', label: 'In Progress' },
  completed:   { bg: '#f0fdf4', color: '#16a34a', label: 'Completed' },
};

const NEXT_STATUSES: Record<TaskStatus, TaskStatus[]> = {
  todo:        ['in_progress', 'completed'],
  in_progress: ['completed', 'todo'],
  completed:   ['todo'],
};

function isOverdue(task: Task): boolean {
  return task.status !== 'completed' && new Date(task.dueDate) < new Date();
}

interface Props {
  task: Task;
  onStatusChange: (taskId: string, status: TaskStatus) => void;
  updating: boolean;
}

export function TaskItem({ task, onStatusChange, updating }: Props) {
  const priorityStyle = PRIORITY_STYLE[task.priority];
  const statusStyle = STATUS_STYLE[task.status];
  const nextStatuses = NEXT_STATUSES[task.status];
  const overdue = isOverdue(task);
  const completed = task.status === 'completed';

  const dueDateFormatted = new Date(task.dueDate).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  const borderColor = overdue ? '#ef4444' : completed ? '#22c55e' : '#6366f1';

  return (
    <div
      style={{
        background: overdue ? '#fff5f5' : '#fff',
        border: `1px solid ${overdue ? '#fecaca' : '#e2e8f0'}`,
        borderLeft: `4px solid ${borderColor}`,
        borderRadius: 10,
        padding: '14px 16px',
        opacity: completed ? 0.7 : 1,
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 4 }}>
            <span
              style={{
                fontSize: 14,
                fontWeight: 600,
                color: completed ? '#94a3b8' : '#0f172a',
                textDecoration: completed ? 'line-through' : 'none',
              }}
            >
              {task.title}
            </span>
            <Badge bg={priorityStyle.bg} color={priorityStyle.color}>{priorityStyle.label}</Badge>
            <Badge bg={statusStyle.bg} color={statusStyle.color}>{statusStyle.label}</Badge>
            {overdue && <Badge bg="#fef2f2" color="#ef4444">Overdue</Badge>}
          </div>
          <p style={{ margin: '0 0 8px', fontSize: 13, color: '#64748b', lineHeight: 1.5 }}>
            {task.description}
          </p>
          <div style={{ fontSize: 12, color: '#94a3b8' }}>
            Due:{' '}
            <strong style={{ color: overdue ? '#ef4444' : '#64748b' }}>{dueDateFormatted}</strong>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, flexShrink: 0 }}>
          {nextStatuses.map((status) => (
            <button
              key={status}
              onClick={() => onStatusChange(task.id, status)}
              disabled={updating}
              style={{
                padding: '5px 12px',
                fontSize: 12,
                fontWeight: 500,
                border: '1px solid #e2e8f0',
                borderRadius: 6,
                background: updating ? '#f8fafc' : '#fff',
                color: updating ? '#94a3b8' : '#334155',
                cursor: updating ? 'not-allowed' : 'pointer',
                whiteSpace: 'nowrap',
              }}
            >
              {updating ? '…' : `Mark ${STATUS_STYLE[status].label}`}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function Badge({ bg, color, children }: { bg: string; color: string; children: React.ReactNode }) {
  return (
    <span
      style={{
        display: 'inline-block',
        padding: '2px 8px',
        borderRadius: 999,
        background: bg,
        color,
        fontSize: 11,
        fontWeight: 600,
      }}
    >
      {children}
    </span>
  );
}
