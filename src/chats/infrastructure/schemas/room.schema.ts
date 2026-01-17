import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({ timestamps: true })
export class RoomDocument extends Document {
  @Prop({ required: true })
  taskId: string;

  @Prop()
  ticketId?: string;

  @Prop({ required: true })
  clientId: string; // ID du client

  @Prop({ required: true })
  runnerId: string; // ID du runner

  @Prop({ type: Date })
  createdAt: Date;

  @Prop({ type: Date })
  updatedAt: Date;
}

export const RoomSchema = SchemaFactory.createForClass(RoomDocument);
