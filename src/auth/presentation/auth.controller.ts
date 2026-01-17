import { Controller, Post, Body, Get, UseGuards } from '@nestjs/common';
import { AuthService } from '../application/services/auth.service';
import { RegisterDto } from '../application/dtos/register.dto';
import { LoginDto } from '../application/dtos/login.dto';
import { RefreshTokenDto } from '../application/dtos/refresh-token.dto';
import { ValidateProfileDto } from '../application/dtos/validate-profile.dto';
import { ForgotPasswordDto } from '../application/dtos/forgot-password.dto';
import { AuthResponseDto } from '../application/dtos/auth-response.dto';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBody,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../infrastructure/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { UserResponseDto } from 'src/users/application/dtos/user-response.dto';
import { GenerateIdTokenDto } from 'src/common/app.dto';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}
  @Post('generate-id-token')
  @ApiOperation({ summary: 'Generate a Firebase idToken for a phone number' })
  @ApiBody({ type: GenerateIdTokenDto })
  @ApiResponse({ status: 201, description: 'Returns the generated idToken' })
  @ApiResponse({ status: 400, description: 'Phone number is required' })
  @ApiResponse({ status: 500, description: 'Failed to generate idToken' })
  async generateIdToken(
    @Body() body: GenerateIdTokenDto,
  ): Promise<{ idToken: string }> {
    return this.authService.generateIdToken(body);
  }
  @Post('register')
  @ApiOperation({ summary: 'Register a new user' })
  @ApiResponse({
    status: 201,
    description: 'User registered',
    type: AuthResponseDto,
  })
  async register(@Body() registerDto: RegisterDto): Promise<AuthResponseDto> {
    return this.authService.register(registerDto);
  }

  @Post('login')
  @ApiOperation({ summary: 'Login a user' })
  @ApiResponse({
    status: 200,
    description: 'User logged in',
    type: AuthResponseDto,
  })
  async login(@Body() loginDto: LoginDto): Promise<AuthResponseDto> {
    return this.authService.login(loginDto);
  }

  @Post('refresh')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Refresh access token' })
  @ApiResponse({ status: 200, description: 'Token refreshed' })
  async refresh(
    @Body() refreshTokenDto: RefreshTokenDto,
  ): Promise<{ token: string; refreshToken: string }> {
    return this.authService.refreshToken(refreshTokenDto);
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get current user info' })
  @ApiResponse({
    status: 200,
    description: 'User info retrieved',
    type: UserResponseDto,
  })
  async authMe(@CurrentUser() user: UserResponseDto): Promise<UserResponseDto> {
    return this.authService.authMe(user.id);
  }

  @Post('forgot-password')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Request password reset' })
  @ApiResponse({ status: 200, description: 'Password reset link sent' })
  async forgotPassword(
    @Body() forgotPasswordDto: ForgotPasswordDto,
  ): Promise<void> {
    return this.authService.forgotPassword(forgotPasswordDto);
  }

  @Post('validate-profile')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Validate a runner profile (admin only)' })
  @ApiResponse({
    status: 200,
    description: 'Profile validated',
    type: UserResponseDto,
  })
  async validateProfile(
    @Body() validateProfileDto: ValidateProfileDto,
    @CurrentUser() user: UserResponseDto,
  ): Promise<UserResponseDto> {
    return this.authService.validateProfile(validateProfileDto, user);
  }
}
