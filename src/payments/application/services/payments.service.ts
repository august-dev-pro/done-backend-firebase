import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
  InternalServerErrorException,
  Logger,
  Inject,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Payment } from '../../domain/entities/payment.entity';
import { CreatePaymentDto } from '../dtos/create-payment.dto';
import { PaymentProvider } from '../../domain/interfaces/payment.provider.interface';
import { TasksService } from '../../../tasks/application/services/tasks.service';
import { UserResponseDto } from '../../../users/application/dtos/user-response.dto';
import { plainToClass } from 'class-transformer';
import { InjectQueue } from '@nestjs/bull';
import { Queue } from 'bull';
import { NOTIFICATION_QUEUE } from '../../../queues/jobs/notification.job';
import { PaymentDocument } from 'src/payments/infrastructure/schemas/payment.schema';
import { PaymentResponseDto } from '../dtos/payment-response.dto';
import { WalletService } from 'src/wallet/application/services/wallet.service';
import { TransactionStatus } from 'src/wallet/domain/entities/transaction.entity';

@Injectable()
export class PaymentsService {
  private readonly logger = new Logger(PaymentsService.name);

  constructor(
    @InjectModel('Payment') private paymentModel: Model<PaymentDocument>,
    private readonly tasksService: TasksService,

    @Inject('PaymentProvider')
    private readonly paymentProvider: PaymentProvider,
    @InjectQueue(NOTIFICATION_QUEUE) private readonly notificationQueue: Queue,
    private readonly walletService: WalletService,
  ) {}

  async create(
    createPaymentDto: CreatePaymentDto,
    client: UserResponseDto,
  ): Promise<PaymentResponseDto> {
    try {
      const task = await this.tasksService.findById(createPaymentDto.taskId);
      if (!task) {
        throw new NotFoundException(
          `Task with ID ${createPaymentDto.taskId} not found`,
        );
      }

      if (!task.runnerId) {
        throw new BadRequestException('Task has no assigned runner');
      }

      if (task.clientId !== client.id) {
        throw new ForbiddenException(
          'Only the task client can initiate payment',
        );
      }

      if (createPaymentDto.phoneNumber !== client.phoneNumber) {
        throw new ForbiddenException('Phone number does not match the client');
      }

      const wallet = await this.walletService.getWallet(client.id);
      if (wallet.balance < createPaymentDto.amount) {
        throw new BadRequestException('Insufficient wallet balance');
      }

      await this.walletService.blockFunds(
        createPaymentDto.taskId,
        client.id,
        task.runnerId,
        createPaymentDto.amount,
      );

      const { transactionId } = await this.paymentProvider.processPayment(
        createPaymentDto.amount,
        client.phoneNumber,
      );

      const payment = new Payment(
        '',
        createPaymentDto.taskId,
        createPaymentDto.amount,
        TransactionStatus.PENDING,
        createPaymentDto.provider,
        client.id,
        task.runnerId,
        transactionId,
      );

      const createdPayment = await this.paymentModel.create(payment);
      let paymentEntity = this.toEntity(createdPayment);

      const isVerified = await this.paymentProvider.verifyPayment(
        transactionId,
      );
      if (isVerified) {
        paymentEntity.status = 'completed';
        await this.paymentModel.updateOne(
          { _id: createdPayment._id },
          { status: 'completed' },
        );

        // Transfert des fonds au runner
        await this.walletService.transferFunds(createPaymentDto.taskId);
      } else {
        paymentEntity.status = 'failed';
        await this.paymentModel.updateOne(
          { _id: createdPayment._id },
          { status: 'failed' },
        );
      }

      await this.sendPaymentNotifications(paymentEntity, client, task.runnerId);

      return plainToClass(PaymentResponseDto, paymentEntity);
    } catch (error) {
      this.logger.error(
        `Failed to create payment: ${error.message}`,
        error.stack,
      );
      if (
        error instanceof NotFoundException ||
        error instanceof ForbiddenException ||
        error instanceof BadRequestException
      ) {
        throw error;
      }
      throw new InternalServerErrorException('Failed to create payment');
    }
  }

  private async sendPaymentNotifications(
    payment: Payment,
    client: UserResponseDto,
    runnerId: string,
  ): Promise<void> {
    try {
      const statusMessage =
        payment.status === 'completed' ? 'completed successfully' : 'failed';
      const priority = payment.status === 'completed' ? 2 : 1; // Priorité plus élevée pour les échecs

      // Notification au client
      await this.notificationQueue.add(
        {
          userId: client.id,
          message: `Your payment of ${payment.amount} FCFA for task ${payment.taskId} has ${statusMessage}.`,
        },
        { priority }, // Priorité dynamique selon le statut
      );

      // Notification au runner
      await this.notificationQueue.add(
        {
          userId: runnerId,
          message: `You have received a payment of ${payment.amount} FCFA for task ${payment.taskId}. Status: ${statusMessage}.`,
        },
        { priority }, // Même priorité
      );

      this.logger.log(`Notifications queued for payment ${payment.id}`);
    } catch (error) {
      this.logger.error(
        `Failed to queue notifications for payment ${payment.id}: ${error.message}`,
        error.stack,
      );
      // Ne pas relancer l'erreur pour ne pas bloquer le processus principal
    }
  }

  private toEntity(doc: PaymentDocument): Payment {
    return new Payment(
      (doc._id as Types.ObjectId).toString(),
      doc.taskId,
      doc.amount,
      doc.status,
      doc.provider,
      doc.clientId,
      doc.runnerId,
      doc.transactionId,
      doc.createdAt,
      doc.updatedAt,
    );
  }
}
