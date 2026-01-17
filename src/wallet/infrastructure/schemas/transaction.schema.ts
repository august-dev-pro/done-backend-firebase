import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { TransactionStatus } from '../../domain/entities/transaction.entity';

@Schema({ timestamps: true })
export class TransactionDocument extends Document {
  @Prop({ required: true })
  taskId: string;

  @Prop({ required: true })
  amount: number;

  @Prop({ required: true })
  clientId: string;

  @Prop({ required: true })
  runnerId: string;

  @Prop({ required: true, enum: TransactionStatus, default: TransactionStatus.PENDING })
  status: TransactionStatus;

  @Prop({ type: Date })
  createdAt: Date;

  @Prop({ type: Date })
  updatedAt: Date;
}

export const TransactionSchema = SchemaFactory.createForClass(TransactionDocument);