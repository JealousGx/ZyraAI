import { Schema, model, Document } from 'mongoose';

export interface IStudent extends Document {
  id: string;
  name: string;
  email: string;
  grade: number;
  gpa: number;
  counselorId: string;
  enrollmentStatus: 'active' | 'at_risk';
}

const StudentSchema = new Schema<IStudent>(
  {
    id: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    email: { type: String, required: true },
    grade: { type: Number, required: true },
    gpa: { type: Number, required: true },
    counselorId: { type: String, required: true },
    enrollmentStatus: { type: String, enum: ['active', 'at_risk'], required: true },
  },
  { versionKey: false }
);

export const Student = model<IStudent>('Student', StudentSchema);
