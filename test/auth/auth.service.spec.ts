import { Test, TestingModule } from '@nestjs/testing';
import { AuthService } from '../../src/auth/application/services/auth.service';
import { UsersService } from '../../src/users/application/services/users.service';
import { JwtService } from '@nestjs/jwt';
import { User } from '../../src/users/domain/entities/user.entity';
import * as firebase from 'firebase-admin';

jest.mock('firebase-admin');

describe('AuthService', () => {
  let service: AuthService;
  let usersService: UsersService;
  let jwtService: JwtService;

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

  const mockUsersService = {
    create: jest.fn(),
    findByPhoneNumber: jest.fn(),
  };

  const mockJwtService = {
    sign: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: UsersService, useValue: mockUsersService },
        { provide: JwtService, useValue: mockJwtService },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
    usersService = module.get<UsersService>(UsersService);
    jwtService = module.get<JwtService>(JwtService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('register', () => {
    it('should register a new user', async () => {
      const registerDto = {
        phoneNumber: '+2251234567890',
        role: 'client',
        idToken: 'valid-token',
      };
      (firebase.auth as any).mockReturnValue({
        verifyIdToken: jest
          .fn()
          .mockResolvedValue({ phone_number: registerDto.phoneNumber }),
      });
      mockUsersService.findByPhoneNumber.mockResolvedValue(null);
      mockUsersService.create.mockResolvedValue(mockUser);
      mockJwtService.sign.mockReturnValue('jwt-token');

      const result = await service.register(registerDto);
      expect(result).toEqual({ user: mockUser, token: 'jwt-token' });
      expect(usersService.create).toHaveBeenCalled();
      expect(jwtService.sign).toHaveBeenCalledWith({
        sub: mockUser.id,
        role: mockUser.role,
      });
    });
  });
});
