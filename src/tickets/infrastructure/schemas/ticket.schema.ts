import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { TicketCategory, TicketStatus } from '../../domain/entities/ticket.entity';

@Schema({ timestamps: true })
export class TicketDocument extends Document {
  @Prop({ required: true })
  taskId: string;

  @Prop({ required: true })
  creatorId: string;

  @Prop({ required: true, enum: TicketCategory })
  category: TicketCategory;

  @Prop({ required: true })
  description: string;

  @Prop({ required: true, enum: TicketStatus, default: TicketStatus.OPEN })
  status: TicketStatus;

  @Prop()
  chatId?: string;

  @Prop({ type: Date })
  createdAt: Date;

  @Prop({ type: Date })
  updatedAt: Date;
}

export const TicketSchema = SchemaFactory.createForClass(TicketDocument);