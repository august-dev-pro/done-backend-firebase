import { Controller, Post, Body, UseGuards } from '@nestjs/common';
import { PaymentsService } from '../application/services/payments.service';
import { CreatePaymentDto } from '../application/dtos/create-payment.dto';
import { PaymentResponseDto } from '../application/dtos/payment-response.dto';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../../auth/infrastructure/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { UserResponseDto } from 'src/users/application/dtos/user-response.dto';

@ApiTags('payments')
@Controller('payments')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new payment' })
  @ApiResponse({
    status: 201,
    description: 'Payment created',
    type: PaymentResponseDto,
  })
  async create(
    @Body() createPaymentDto: CreatePaymentDto,
    @CurrentUser() user: UserResponseDto,
  ): Promise<PaymentResponseDto> {
    return this.paymentsService.create(createPaymentDto, user);
  }
}
