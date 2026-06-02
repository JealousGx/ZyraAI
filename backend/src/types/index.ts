export type TaskStatus = 'todo' | 'in_progress' | 'completed';
export type TaskPriority = 'low' | 'medium' | 'high' | 'urgent';
export type UrgencyLevel = 'low' | 'medium' | 'high' | 'critical';
export type EnrollmentStatus = 'active' | 'at_risk';

export interface Task {
  id: string;
  studentId: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: string;
  createdAt: string;
  updatedAt: string;
}

export interface Message {
  id: string;
  studentId: string;
  from: string;
  subject: string;
  preview: string;
  read: boolean;
  receivedAt: string;
}

export interface Student {
  id: string;
  name: string;
  grade: number;
  email: string;
  counselorId: string;
  gpa: number;
  enrollmentStatus: EnrollmentStatus;
}

export interface ActionCenterResponse {
  student: Student;
  tasks: Task[];
  messages: Message[];
  urgencyLevel: UrgencyLevel;
  unreadMessageCount: number;
  summary: {
    totalTasks: number;
    todoTasks: number;
    overdueTasks: number;
    completedTasks: number;
  };
}
