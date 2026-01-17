import {
  Injectable,
  NotFoundException,
  BadRequestException,
  InternalServerErrorException,
  Logger,
  Inject,
  ForbiddenException,
} from '@nestjs/common';
import { User } from '../../domain/entities/user.entity';
import { UserRepository } from '../../domain/interfaces/user.repository.interface';
import { CreateUserDto } from '../dtos/create-user.dto';
import { UpdateUserDto } from '../dtos/update-user.dto';
import { UserResponseDto } from '../dtos/user-response.dto';
import { plainToClass } from 'class-transformer';
import { FilterUsersDto } from '../dtos/filter-users.dto';
import { Follow } from 'src/users/domain/entities/follow.entity';
import { InjectQueue } from '@nestjs/bull';
import { Queue } from 'bull';
import { NOTIFICATION_QUEUE } from '../../../queues/jobs/notification.job';
import { WalletService } from 'src/wallet/application/services/wallet.service';

@Injectable()
export class UsersService {
  private readonly logger = new Logger(UsersService.name);
  constructor(
    @Inject('UserRepository') private readonly userRepository: UserRepository,
    @InjectQueue(NOTIFICATION_QUEUE) private readonly notificationQueue: Queue,
    private readonly walletService: WalletService,
  ) {}

  async create(createUserDto: CreateUserDto): Promise<UserResponseDto> {
    try {
      const user = new User(
        createUserDto.phoneNumber,
        createUserDto.role,
        undefined,
        createUserDto.email,
        createUserDto.firstName,
        createUserDto.lastName,
        createUserDto.competencies,
        createUserDto.identityDocument,
        createUserDto.role === 'runner' ? false : undefined,
        undefined,
        undefined,
        createUserDto.fcmToken,
      );

      const createdUser = await this.userRepository.create(user);

      if (!createdUser.id) {
        throw new InternalServerErrorException('Created user has no ID');
      }

      await this.walletService.createWalletForUser(createdUser.id);

      const result = this.toResponseDto(createdUser);

      return result;
    } catch (error) {
      this.logger.error(`Failed to create user: ${error.message}`, error.stack);
      if (error.code === 11000) {
        throw new BadRequestException(
          `Phone number ${createUserDto.phoneNumber} is already in use`,
        );
      }
      throw new InternalServerErrorException('Failed to create user');
    }
  }

  async findById(id: string): Promise<UserResponseDto> {
    try {
      const user = await this.userRepository.findById(id);

      return this.toResponseDto(user!);
    } catch (error) {
      this.logger.error(
        `Failed to find user by ID ${id}: ${error.message}`,
        error.stack,
      );
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new InternalServerErrorException('Failed to find user');
    }
  }

  async findByPhoneNumber(phoneNumber: string): Promise<UserResponseDto> {
    try {
      const user = await this.userRepository.findByPhoneNumber(phoneNumber);
      if (!user) {
        throw new NotFoundException(
          `User with phone number ${phoneNumber} not found`,
        );
      }

      return this.toResponseDto(user);
    } catch (error) {
      this.logger.error(
        `Failed to find user by phone number ${phoneNumber}: ${error.message}`,
        error.stack,
      );
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new InternalServerErrorException(
        'Failed to find user by phone number',
      );
    }
  }

  async findAdmins(): Promise<UserResponseDto[]> {
    try {
      const admins = await this.userRepository.findByRole('admin');
      return admins.map((admin) => this.toResponseDto(admin));
    } catch (error) {
      this.logger.error(`Failed to find admins: ${error.message}`, error.stack);
      throw new InternalServerErrorException('Failed to find admins');
    }
  }

  async update(
    id: string,
    updateUserDto: UpdateUserDto,
  ): Promise<UserResponseDto> {
    try {
      const user = await this.userRepository.update(id, updateUserDto);

      return this.toResponseDto(user!);
    } catch (error) {
      this.logger.error(
        `Failed to update user with ID ${id}: ${error.message}`,
        error.stack,
      );
      if (error instanceof NotFoundException) {
        throw error;
      }
      if (error.code === 11000) {
        throw new BadRequestException('Phone number is already in use');
      }
      throw new InternalServerErrorException('Failed to update user');
    }
  }

  async delete(id: string): Promise<void> {
    try {
      const user = await this.userRepository.findById(id);
      if (!user) {
        throw new NotFoundException(`User with ID ${id} not found`);
      }
      await this.userRepository.delete(id);
    } catch (error) {
      this.logger.error(
        `Failed to delete user with ID ${id}: ${error.message}`,
        error.stack,
      );
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new InternalServerErrorException('Failed to delete user');
    }
  }

  async filter(filterDto: FilterUsersDto): Promise<UserResponseDto[]> {
    console.log(filterDto);
    try {
      const filters = {
        role: filterDto.role,
        isVerified: filterDto.isVerified,
        competencies: filterDto.competencies,
      };

      const users = await this.userRepository.filter(filters);
      return users.map(this.toResponseDto);
    } catch (error) {
      this.logger.error(
        `Failed to filter users: ${error.message}`,
        error.stack,
      );
      throw new InternalServerErrorException('Failed to filter users');
    }
  }

  async followClient(
    follower: UserResponseDto,
    followedId: string,
  ): Promise<void> {
    try {
      if (follower.role !== 'runner') {
        throw new ForbiddenException('Only runners can follow clients');
      }

      const followedUser = await this.userRepository.findById(followedId);
      if (!followedUser) {
        throw new NotFoundException(`User with ID ${followedId} not found`);
      }

      if (followedUser.role !== 'client') {
        throw new BadRequestException('You can only follow clients');
      }

      const isAlreadyFollowing = await this.userRepository.isFollowing(
        follower.id,
        followedId,
      );
      if (isAlreadyFollowing) {
        // Si le runner suit déjà le client, on unfollow
        await this.userRepository.unfollow(follower.id, followedId);
        await this.notificationQueue.add(
          {
            userId: followedId,
            message: `Runner ${follower.firstName} ${follower.lastName} has unfollowed you.`,
          },
          { priority: 2 },
        );
      } else {
        // Sinon, on crée une nouvelle relation de suivi
        const follow = new Follow('', follower.id, followedId);
        await this.userRepository.follow(follow);
        await this.notificationQueue.add(
          {
            userId: followedId,
            message: `Runner ${follower.firstName} ${follower.lastName} has started following you.`,
          },
          { priority: 2 },
        );
      }
    } catch (error) {
      this.logger.error(
        `Failed to follow/unfollow client ${followedId} by runner ${follower.id}: ${error.message}`,
        error.stack,
      );
      if (
        error instanceof NotFoundException ||
        error instanceof ForbiddenException ||
        error instanceof BadRequestException
      ) {
        throw error;
      }
      throw new InternalServerErrorException(
        'Failed to follow/unfollow client',
      );
    }
  }

  async getFollowedClients(followerId: string): Promise<string[]> {
    try {
      return await this.userRepository.getFollowedClients(followerId);
    } catch (error) {
      this.logger.error(
        `Failed to get followed clients for runner ${followerId}: ${error.message}`,
        error.stack,
      );
      throw new InternalServerErrorException('Failed to get followed clients');
    }
  }

  private toResponseDto(user: User): UserResponseDto {
    return plainToClass(UserResponseDto, user);

    // {
    //   excludeExtraneousValues: true,
    //   enableImplicitConversion: true,
    // }
  }
}
