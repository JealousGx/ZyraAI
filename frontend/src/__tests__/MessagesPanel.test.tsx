import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MessagesPanel } from '../components/MessagesPanel';
import { Message } from '../types';

const UNREAD: Message = {
  id: 'msg_001',
  studentId: 'stu_001',
  from: 'Mrs. Thompson (Math)',
  subject: 'Maya missing assignments',
  preview: 'Maya has not submitted the last three homework sets...',
  read: false,
  receivedAt: '2026-05-30T08:30:00Z',
};

const READ: Message = {
  id: 'msg_002',
  studentId: 'stu_001',
  from: 'Attendance Office',
  subject: 'Absence notification',
  preview: 'Maya was marked absent on May 25.',
  read: true,
  receivedAt: '2026-05-25T09:00:00Z',
};

describe('MessagesPanel', () => {
  it('renders the unread count badge when unreadCount > 0', () => {
    render(<MessagesPanel messages={[UNREAD, READ]} unreadCount={1} />);
    expect(screen.getByText('1 unread')).toBeInTheDocument();
  });

  it('does not render unread badge when unreadCount is 0', () => {
    render(<MessagesPanel messages={[READ]} unreadCount={0} />);
    expect(screen.queryByText(/unread/)).not.toBeInTheDocument();
  });

  it('renders all message subjects', () => {
    render(<MessagesPanel messages={[UNREAD, READ]} unreadCount={1} />);
    expect(screen.getByText('Maya missing assignments')).toBeInTheDocument();
    expect(screen.getByText('Absence notification')).toBeInTheDocument();
  });

  it('renders sender names', () => {
    render(<MessagesPanel messages={[UNREAD]} unreadCount={1} />);
    expect(screen.getByText('Mrs. Thompson (Math)')).toBeInTheDocument();
  });
});
