import { LoginDto } from 'src/auth/application/dtos/login.dto';
import { RegisterDto } from 'src/auth/application/dtos/register.dto';
import { User } from 'src/users/domain/entities/user.entity';

export interface AuthService {
  register(registerDto: RegisterDto): Promise<{ user: User; token: string }>;
  login(loginDto: LoginDto): Promise<{ user: User; token: string }>;
  validateUser(phoneNumber: string): Promise<User>;
}
