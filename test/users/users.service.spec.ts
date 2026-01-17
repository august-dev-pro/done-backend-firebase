import { Test, TestingModule } from '@nestjs/testing';
import { UsersService } from '../../src/users/application/services/users.service';
import { UserRepository } from '../../src/users/domain/interfaces/user.repository.interface';
import { User } from '../../src/users/domain/entities/user.entity';
import { NotFoundException } from '@nestjs/common';

describe('UsersService', () => {
  let service: UsersService;
  let repository: UserRepository;

  const mockUser = new User(
    '507f1f77bcf86cd799439011',
    '+2251234567890',
    'client',
    'john.doe@example.com',
    'John',
    'Doe',
    [],
    '',
    false,
    new Date(),
    new Date(),
  );

  const mockRepository = {
    create: jest.fn(),
    findById: jest.fn(),
    findByPhoneNumber: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
        { provide: 'UserRepository', useValue: mockRepository },
      ],
    }).compile();

    service = module.get<UsersService>(UsersService);
    repository = module.get<UserRepository>('UserRepository');
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should create a user', async () => {
      mockRepository.create.mockResolvedValue(mockUser);
      const createUserDto = {
        phoneNumber: '+2251234567890',
        role: 'client',
        email: 'john.doe@example.com',
        firstName: 'John',
        lastName: 'Doe',
      };
      const result = await service.create(createUserDto);
      expect(result).toEqual(mockUser);
      expect(repository.create).toHaveBeenCalledWith(expect.any(User));
    });
  });

  describe('findById', () => {
    it('should return a user', async () => {
      mockRepository.findById.mockResolvedValue(mockUser);
      const result = await service.findById('507f1f77bcf86cd799439011');
      expect(result).toEqual(mockUser);
      expect(repository.findById).toHaveBeenCalledWith(
        '507f1f77bcf86cd799439011',
      );
    });

    it('should throw NotFoundException if user not found', async () => {
      mockRepository.findById.mockResolvedValue(null);
      await expect(
        service.findById('507f1f77bcf86cd799439011'),
      ).rejects.toThrow(NotFoundException);
    });
  });
});
