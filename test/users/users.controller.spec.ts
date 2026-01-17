import { Test, TestingModule } from '@nestjs/testing';
import { UsersController } from '../../src/users/presentation/users.controller';
import { UsersService } from '../../src/users/application/services/users.service';
import { User } from '../../src/users/domain/entities/user.entity';
import { Role } from 'src/users/domain/enums/role.enum';

describe('UsersController', () => {
  let controller: UsersController;
  let service: UsersService;

  const mockUser = new User(
    '507f1f77bcf86cd799439011',
    '+2251234567890',
    Role.CLIENT,
    'john.doe@example.com',
    'John',
    'Doe',
    [],
    '',
    false,
    new Date(),
    new Date(),
  );

  const mockService = {
    create: jest.fn(),
    findById: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [UsersController],
      providers: [{ provide: UsersService, useValue: mockService }],
    }).compile();

    controller = module.get<UsersController>(UsersController);
    service = module.get<UsersService>(UsersService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('create', () => {
    it('should create a user', async () => {
      mockService.create.mockResolvedValue(mockUser);
      const createUserDto = {
        phoneNumber: '+2251234567890',
        role: 'client',
        email: 'john.doe@example.com',
        firstName: 'John',
        lastName: 'Doe',
      };
      const result = await controller.create(createUserDto);
      expect(result).toEqual(mockUser);
      expect(service.create).toHaveBeenCalledWith(createUserDto);
    });
  });

  describe('findById', () => {
    it('should return a user', async () => {
      mockService.findById.mockResolvedValue(mockUser);
      const result = await controller.findById('507f1f77bcf86cd799439011');
      expect(result).toEqual(mockUser);
      expect(service.findById).toHaveBeenCalledWith('507f1f77bcf86cd799439011');
    });
  });
});
