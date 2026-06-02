import { Schema, model, Document } from 'mongoose';

export interface IMessage extends Document {
  id: string;
  studentId: string;
  from: string;
  subject: string;
  preview: string;
  read: boolean;
  receivedAt: string;
}

const MessageSchema = new Schema<IMessage>(
  {
    id: { type: String, required: true, unique: true },
    studentId: { type: String, required: true, index: true },
    from: { type: String, required: true },
    subject: { type: String, required: true },
    preview: { type: String, required: true },
    read: { type: Boolean, required: true },
    receivedAt: { type: String, required: true },
  },
  { versionKey: false }
);

export const Message = model<IMessage>('Message', MessageSchema);
