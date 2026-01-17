import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  HttpCode,
  HttpStatus,
  UseGuards,
  Query,
} from '@nestjs/common';
import { UsersService } from '../application/services/users.service';
import { CreateUserDto } from '../application/dtos/create-user.dto';
import { UpdateUserDto } from '../application/dtos/update-user.dto';
import { UserResponseDto } from '../application/dtos/user-response.dto';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiQuery,
  ApiBearerAuth,
  ApiBody,
  ApiParam,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../../auth/infrastructure/guards/jwt-auth.guard';
import { FilterUsersDto } from '../application/dtos/filter-users.dto';
import { Role } from '../domain/enums/role.enum';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';

@ApiTags('users')
@Controller('users')
@ApiBearerAuth()
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new user' })
  @ApiResponse({
    status: 201,
    description: 'User created',
    type: UserResponseDto,
  })
  async create(@Body() createUserDto: CreateUserDto): Promise<UserResponseDto> {
    return this.usersService.create(createUserDto);
  }

  @Get('filter')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Filter users by criteria' })
  @ApiQuery({ name: 'role', enum: Role, required: false, example: 'runner' })
  @ApiQuery({
    name: 'isVerified',
    type: Boolean,
    required: false,
    example: true,
  })
  @ApiQuery({
    name: 'competencies',
    type: String,
    required: false,
    example: 'plumbing',
    isArray: true,
    description:
      'Array of competencies (e.g., competencies=plumbing&competencies=cleaning)',
    explode: true,
    style: 'form',
  })
  @ApiResponse({
    status: 200,
    description: 'List of filtered users',
    type: [UserResponseDto],
  })
  @ApiResponse({ status: 500, description: 'Failed to filter users' })
  async filter(@Query() filterDto: FilterUsersDto): Promise<UserResponseDto[]> {
    return this.usersService.filter(filterDto);
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Get user by ID' })
  @ApiResponse({
    status: 200,
    description: 'User found',
    type: UserResponseDto,
  })
  async findById(@Param('id') id: string): Promise<UserResponseDto> {
    return this.usersService.findById(id);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Update user by ID' })
  @ApiResponse({
    status: 200,
    description: 'User updated',
    type: UserResponseDto,
  })
  async update(
    @Param('id') id: string,
    @Body() updateUserDto: UpdateUserDto,
  ): Promise<UserResponseDto> {
    return this.usersService.update(id, updateUserDto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete user by ID' })
  @ApiResponse({ status: 204, description: 'User deleted' })
  async delete(@Param('id') id: string): Promise<void> {
    return this.usersService.delete(id);
  }

  @Post(':clientId/follow')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Follow or unfollow a client (runners only)' })
  @ApiParam({
    name: 'clientId',
    description: 'Client ID to follow/unfollow',
    type: String,
  })
  @ApiResponse({ status: 200, description: 'Follow/unfollow successful' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  @ApiResponse({ status: 404, description: 'Client not found' })
  async followClient(
    @Param('clientId') clientId: string,
    @CurrentUser() user: UserResponseDto,
  ): Promise<void> {
    return this.usersService.followClient(user, clientId);
  }
}
