import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { TaskItem } from '../components/TaskItem';
import { Task } from '../types';

const BASE_TASK: Task = {
  id: 'tsk_001',
  studentId: 'stu_001',
  title: 'Submit FAFSA application',
  description: 'Deadline is approaching.',
  status: 'todo',
  priority: 'urgent',
  dueDate: '2030-01-01',
  createdAt: '2026-05-13T14:00:00Z',
  updatedAt: '2026-05-13T14:00:00Z',
};

const OVERDUE_TASK: Task = {
  ...BASE_TASK,
  dueDate: '2020-01-01', // past date
};

describe('TaskItem', () => {
  it('renders task title', () => {
    render(<TaskItem task={BASE_TASK} onStatusChange={vi.fn()} updating={false} />);
    expect(screen.getByText('Submit FAFSA application')).toBeInTheDocument();
  });

  it('shows Overdue badge when dueDate is in the past and not completed', () => {
    render(<TaskItem task={OVERDUE_TASK} onStatusChange={vi.fn()} updating={false} />);
    expect(screen.getByText('Overdue')).toBeInTheDocument();
  });

  it('does not show Overdue badge when task is completed even if past due', () => {
    const completedTask: Task = { ...OVERDUE_TASK, status: 'completed' };
    render(<TaskItem task={completedTask} onStatusChange={vi.fn()} updating={false} />);
    expect(screen.queryByText('Overdue')).not.toBeInTheDocument();
  });

  it('calls onStatusChange with correct args when button is clicked', () => {
    const onStatusChange = vi.fn();
    render(<TaskItem task={BASE_TASK} onStatusChange={onStatusChange} updating={false} />);
    fireEvent.click(screen.getByText('Mark In Progress'));
    expect(onStatusChange).toHaveBeenCalledWith('tsk_001', 'in_progress');
  });

  it('disables action buttons while updating', () => {
    render(<TaskItem task={BASE_TASK} onStatusChange={vi.fn()} updating={true} />);
    const buttons = screen.getAllByRole('button');
    buttons.forEach((btn) => expect(btn).toBeDisabled());
  });
});
