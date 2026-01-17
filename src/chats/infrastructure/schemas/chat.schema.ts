import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({ timestamps: true })
export class ChatDocument extends Document {
  @Prop({ required: true })
  taskId: string;

  @Prop()
  ticketId?: string;

  @Prop({ type: [String], required: true })
  participants: string[];

  @Prop({ type: Date })
  createdAt: Date;

  @Prop({ type: Date })
  updatedAt: Date;
}

export const ChatSchema = SchemaFactory.createForClass(ChatDocument);