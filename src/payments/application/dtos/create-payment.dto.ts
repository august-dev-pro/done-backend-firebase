import { IsString, IsNumber } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreatePaymentDto {
  @ApiProperty({ description: 'Task ID', example: '507f1f77bcf86cd799439011' })
  @IsString()
  taskId: string;

  @ApiProperty({ description: 'Payment amount', example: 10000 })
  @IsNumber()
  amount: number;

  @ApiProperty({ description: 'Provider', example: 'OrangeMoney' })
  @IsString()
  provider: string;

  @ApiProperty({
    description: 'Client phone number',
    example: '+2251234567890',
  })
  @IsString()
  phoneNumber: string;
}
