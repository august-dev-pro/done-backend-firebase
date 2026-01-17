import { Controller, Get, UseGuards } from '@nestjs/common';
import { WalletService } from '../../application/services/wallet.service';
import { Wallet } from '../../domain/entities/wallet.entity';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from 'src/auth/infrastructure/guards/jwt-auth.guard';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import { UserResponseDto } from 'src/users/application/dtos/user-response.dto';

@ApiTags('wallet')
@Controller('wallet')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
export class WalletController {
  constructor(private readonly walletService: WalletService) {}

  @Get()
  @ApiOperation({ summary: 'Get wallet balance for the current user' })
  @ApiResponse({ status: 200, description: 'Wallet retrieved', type: Wallet })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  async getWallet(@CurrentUser() user: UserResponseDto): Promise<Wallet> {
    return this.walletService.getWallet(user.id);
  }
}