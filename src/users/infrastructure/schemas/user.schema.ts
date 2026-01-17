import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { Role } from '../../domain/enums/role.enum';

@Schema({ timestamps: true })
export class UserDocument extends Document {
  _id: Types.ObjectId;

  @Prop({ required: true, unique: true, index: true }) // Index unique déjà implicite via unique: true
  phoneNumber: string;

  @Prop({ required: true, enum: Role, index: true }) // Index simple sur role
  role: Role;

  @Prop()
  email?: string;

  @Prop()
  firstName?: string;

  @Prop()
  lastName?: string;

  @Prop([String])
  competencies?: string[];

  @Prop()
  identityDocument?: string;

  @Prop({ default: false })
  isVerified?: boolean;

  @Prop({ required: false })
  fcmToken?: string; 
}

export const UserSchema = SchemaFactory.createForClass(UserDocument);