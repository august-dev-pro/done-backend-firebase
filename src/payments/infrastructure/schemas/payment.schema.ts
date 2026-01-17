import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({
  timestamps: true,
})
export class PaymentDocument extends Document {
  @Prop({ required: true, index: true }) // Index simple sur taskId
  taskId: string;

  @Prop({ required: true })
  amount: number;

  @Prop({ required: true })
  status: string;

  @Prop({ required: true })
  provider: string;

  @Prop({ required: true, index: true }) // Index simple sur clientId
  clientId: string;

  @Prop({ required: true, index: true }) // Index simple sur runnerId
  runnerId: string;

  @Prop()
  transactionId?: string;

  @Prop({ type: Date })
  createdAt: Date;

  @Prop({ type: Date })
  updatedAt: Date;
}

export const PaymentSchema = SchemaFactory.createForClass(PaymentDocument);

// Ajouter un index composé après la création du schéma
PaymentSchema.index({ clientId: 1, runnerId: 1 }); // Index composé pour les requêtes combinées
