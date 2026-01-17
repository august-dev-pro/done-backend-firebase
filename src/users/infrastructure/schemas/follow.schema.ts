import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({ timestamps: true })
export class FollowDocument extends Document {
  @Prop({ required: true })
  followerId: string;

  @Prop({ required: true })
  followedId: string;

  @Prop({ type: Date })
  createdAt: Date;

  @Prop({ type: Date })
  updatedAt: Date;
}

export const FollowSchema = SchemaFactory.createForClass(FollowDocument);

FollowSchema.index({ followerId: 1, followedId: 1 }, { unique: true });