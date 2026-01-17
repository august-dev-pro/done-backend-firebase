import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { ApplicationStatus } from 'src/tasks/domain/enums/application-status';


@Schema({ timestamps: true })
export class ApplicationDocument extends Document {
  @Prop({ required: true })
  taskId: string;

  @Prop({ required: true })
  runnerId: string;

  @Prop({ required: true })
  message: string;

  @Prop({ required: true, enum: ApplicationStatus, default: ApplicationStatus.PENDING })
  status: ApplicationStatus;

  @Prop({ type: Date })
  createdAt: Date;

  @Prop({ type: Date })
  updatedAt: Date;
}

export const ApplicationSchema = SchemaFactory.createForClass(ApplicationDocument);