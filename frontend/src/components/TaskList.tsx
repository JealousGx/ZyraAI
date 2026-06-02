import { useState } from 'react';
import { Task, TaskStatus } from '../types';
import { TaskItem } from './TaskItem';

type Filter = 'all' | TaskStatus | 'overdue';

interface Props {
  tasks: Task[];
  onStatusChange: (taskId: string, status: TaskStatus) => void;
  updatingTaskId: string | null;
}

function isOverdue(task: Task): boolean {
  return task.status !== 'completed' && new Date(task.dueDate) < new Date();
}

const FILTERS: { value: Filter; label: string }[] = [
  { value: 'all',         label: 'All' },
  { value: 'overdue',     label: 'Overdue' },
  { value: 'todo',        label: 'To Do' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'completed',   label: 'Completed' },
];

export function TaskList({ tasks, onStatusChange, updatingTaskId }: Props) {
  const [filter, setFilter] = useState<Filter>('all');

  const filtered = (() => {
    if (filter === 'all') return tasks;
    if (filter === 'overdue') return tasks.filter(isOverdue);
    return tasks.filter((t) => t.status === filter);
  })();

  const countOf = (f: Filter) => {
    if (f === 'all') return tasks.length;
    if (f === 'overdue') return tasks.filter(isOverdue).length;
    return tasks.filter((t) => t.status === f).length;
  };

  return (
    <div style={cardStyle}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, flexWrap: 'wrap', gap: 10 }}>
        <h3 style={{ margin: 0, fontSize: 17, fontWeight: 700, color: '#0f172a' }}>
          Tasks
          <span style={{ marginLeft: 8, fontSize: 13, fontWeight: 500, color: '#94a3b8' }}>
            ({filtered.length})
          </span>
        </h3>

        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {FILTERS.map(({ value, label }) => {
            const count = countOf(value);
            const active = filter === value;
            return (
              <button
                key={value}
                onClick={() => setFilter(value)}
                style={{
                  padding: '4px 12px',
                  fontSize: 12,
                  fontWeight: active ? 600 : 400,
                  borderRadius: 999,
                  border: active ? '1.5px solid #6366f1' : '1px solid #e2e8f0',
                  background: active ? '#eef2ff' : '#fff',
                  color: active ? '#4f46e5' : '#64748b',
                  cursor: 'pointer',
                }}
              >
                {label} ({count})
              </button>
            );
          })}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '32px 0', color: '#94a3b8', fontSize: 14 }}>
          No tasks in this category.
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {filtered.map((task) => (
            <TaskItem
              key={task.id}
              task={task}
              onStatusChange={onStatusChange}
              updating={updatingTaskId === task.id}
            />
          ))}
        </div>
      )}
    </div>
  );
}

const cardStyle: React.CSSProperties = {
  background: '#fff',
  border: '1px solid #e2e8f0',
  borderRadius: 14,
  padding: 24,
  boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
};
