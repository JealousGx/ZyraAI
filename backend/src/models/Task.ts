import { Schema, model, Document } from 'mongoose';

export interface ITask extends Document {
  id: string;
  studentId: string;
  title: string;
  description: string;
  status: 'todo' | 'in_progress' | 'completed';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  dueDate: string;
  createdAt: string;
  updatedAt: string;
}

const TaskSchema = new Schema<ITask>(
  {
    id: { type: String, required: true, unique: true },
    studentId: { type: String, required: true, index: true },
    title: { type: String, required: true },
    description: { type: String, required: true },
    status: { type: String, enum: ['todo', 'in_progress', 'completed'], required: true },
    priority: { type: String, enum: ['low', 'medium', 'high', 'urgent'], required: true },
    dueDate: { type: String, required: true },
    createdAt: { type: String, required: true },
    updatedAt: { type: String, required: true },
  },
  { versionKey: false }
);

export const Task = model<ITask>('Task', TaskSchema);
