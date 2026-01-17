import { ApiProperty } from '@nestjs/swagger';

export class PaymentResponseDto {
  @ApiProperty({
    description: 'Payment ID',
    example: '507f1f77bcf86cd799439011',
  })
  id: string;

  @ApiProperty({ description: 'Task ID', example: '507f1f77bcf86cd799439011' })
  taskId: string;

  @ApiProperty({ description: 'Payment amount', example: 10000 })
  amount: number;

  @ApiProperty({ description: 'Payment status', example: 'completed' })
  status: string;

  @ApiProperty({ description: 'Provider', example: 'OrangeMoney' })
  provider: string;

  @ApiProperty({
    description: 'Client ID',
    example: '507f1f77bcf86cd799439011',
  })
  clientId: string;

  @ApiProperty({
    description: 'Runner ID',
    example: '507f1f77bcf86cd799439011',
  })
  runnerId: string;

  @ApiProperty({
    description: 'Transaction ID',
    example: 'txn_1234567890',
    required: false,
  })
  transactionId?: string;

  @ApiProperty({
    description: 'Creation date',
    example: '2025-04-15T12:00:00Z',
  })
  createdAt: Date;

  @ApiProperty({ description: 'Update date', example: '2025-04-15T12:00:00Z' })
  updatedAt: Date;
}
