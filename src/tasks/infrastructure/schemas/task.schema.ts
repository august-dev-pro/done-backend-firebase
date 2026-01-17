import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { TaskStatus } from '../../domain/enums/task-status.enum';

@Schema({
  timestamps: true,
})
export class TaskDocument extends Document {
  @Prop({ required: true })
  title: string;

  @Prop({ required: true })
  description: string;

  @Prop({ required: true })
  category: string;

  @Prop({ required: true })
  location: string;

  @Prop({ required: true })
  budget: number;

  @Prop({ required: true })
  dueDate: Date;

  @Prop({ required: true, index: true }) // Index simple sur clientId
  clientId: string;

  @Prop({ enum: TaskStatus, default: TaskStatus.PENDING })
  status: TaskStatus;

  @Prop({ type: String })
  categoryId: string;

  @Prop()
  runnerId?: string;

  @Prop({ type: Date })
  createdAt: Date;

  @Prop({ type: Date })
  updatedAt: Date;
}

export const TaskSchema = SchemaFactory.createForClass(TaskDocument);
TaskSchema.index({ status: 1, runnerId: 1 });
