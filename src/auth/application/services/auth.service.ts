import {
  Injectable,
  UnauthorizedException,
  NotFoundException,
  BadRequestException,
  InternalServerErrorException,
  Logger,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { UsersService } from '../../../users/application/services/users.service';
import { RegisterDto } from '../dtos/register.dto';
import { LoginDto } from '../dtos/login.dto';
import { RefreshTokenDto } from '../dtos/refresh-token.dto';
import { ValidateProfileDto } from '../dtos/validate-profile.dto';
import { ForgotPasswordDto } from '../dtos/forgot-password.dto';
import { GenerateIdTokenDto } from 'src/common/app.dto';
import * as firebase from 'firebase-admin';
import { UserResponseDto } from '../../../users/application/dtos/user-response.dto';
import { InjectQueue } from '@nestjs/bull';
import { Queue } from 'bull';
import { NOTIFICATION_QUEUE } from '../../../queues/jobs/notification.job';
import { ConfigService } from '@nestjs/config';
import { RefreshTokenDocument } from 'src/auth/infrastructure/schemas/refresh-token.schema';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
    @InjectModel('RefreshToken')
    private refreshTokenModel: Model<RefreshTokenDocument>,
    @InjectQueue(NOTIFICATION_QUEUE) private readonly notificationQueue: Queue,
    private readonly configService: ConfigService,
  ) {
    // La configuration Firebase est déjà gérée dans AppModule via initializeFirebase
    // Pas besoin de réinitialiser ici, cela évitera les conflits
  }

  async register(
    registerDto: RegisterDto,
  ): Promise<{ user: UserResponseDto; token: string; refreshToken: string }> {
    try {
      const decodedToken = await firebase
        .auth()
        .verifyIdToken(registerDto.idToken);
      console.log(decodedToken);
      if (decodedToken.phone_number !== registerDto.phoneNumber) {
        throw new UnauthorizedException('Invalid phone number');
      }

      let user = await this.usersService.findByPhoneNumber(
        registerDto.phoneNumber,
      );
      console.log(user);

      if (!user) {
        user = await this.usersService.create({
          phoneNumber: registerDto.phoneNumber,
          role: registerDto.role,
          email: registerDto.email,
          firstName: registerDto.firstName,
          lastName: registerDto.lastName,
          competencies: registerDto.competencies,
          identityDocument: registerDto.identityDocument,
          fcmToken: registerDto.fcmToken, // Ajout du token FCM
        });
      } else {
        // Si l'utilisateur existe déjà, mettre à jour le token FCM
        await this.usersService.update(user.id, {
          fcmToken: registerDto.fcmToken,
        });
        user = await this.usersService.findById(user.id); // Rafraîchir l'utilisateur
      }
      console.log(user);
      const token = await this.generateAccessToken(user);
      const refreshToken = await this.generateRefreshToken(user);

      return { user, token, refreshToken };
    } catch (error) {
      this.logger.error(
        `Failed to register user: ${error.message}`,
        error.stack,
      );
      if (error instanceof UnauthorizedException) {
        throw error;
      }
      throw new InternalServerErrorException('Failed to register user');
    }
  }

  async login(
    loginDto: LoginDto,
  ): Promise<{ user: UserResponseDto; token: string; refreshToken: string }> {
    try {
      const decodedToken = await firebase
        .auth()
        .verifyIdToken(loginDto.idToken);
      if (decodedToken.phone_number !== loginDto.phoneNumber) {
        throw new UnauthorizedException('Invalid phone number');
      }

      const user = await this.usersService.findByPhoneNumber(
        loginDto.phoneNumber,
      );
      if (!user) {
        throw new NotFoundException('User not found');
      }

      // Mettre à jour le token FCM de l'utilisateur
      await this.usersService.update(user.id, {
        fcmToken: loginDto.fcmToken,
      });

      // Rafraîchir l'utilisateur après la mise à jour
      const updatedUser = await this.usersService.findById(user.id);

      const token = await this.generateAccessToken(updatedUser);
      const refreshToken = await this.generateRefreshToken(updatedUser);

      return { user: updatedUser, token, refreshToken };
    } catch (error) {
      this.logger.error(`Failed to login user: ${error.message}`, error.stack);
      if (
        error instanceof UnauthorizedException ||
        error instanceof NotFoundException
      ) {
        throw error;
      }
      throw new InternalServerErrorException('Failed to login user');
    }
  }

  async refreshToken(
    refreshTokenDto: RefreshTokenDto,
  ): Promise<{ token: string; refreshToken: string }> {
    try {
      const refreshTokenDoc = await this.refreshTokenModel.findOne({
        token: refreshTokenDto.refreshToken,
      });
      if (!refreshTokenDoc) {
        throw new UnauthorizedException('Invalid refresh token');
      }

      const user = await this.usersService.findById(refreshTokenDoc.userId);
      if (!user) {
        throw new NotFoundException('User not found');
      }

      await this.refreshTokenModel.deleteOne({
        token: refreshTokenDto.refreshToken,
      });

      const token = await this.generateAccessToken(user);
      const newRefreshToken = await this.generateRefreshToken(user);

      return { token, refreshToken: newRefreshToken };
    } catch (error) {
      this.logger.error(
        `Failed to refresh token: ${error.message}`,
        error.stack,
      );
      if (
        error instanceof UnauthorizedException ||
        error instanceof NotFoundException
      ) {
        throw error;
      }
      throw new InternalServerErrorException('Failed to refresh token');
    }
  }

  async authMe(userId: string): Promise<UserResponseDto> {
    try {
      const user = await this.usersService.findById(userId);
      if (!user) {
        throw new NotFoundException('User not found');
      }
      return user;
    } catch (error) {
      this.logger.error(
        `Failed to get user info: ${error.message}`,
        error.stack,
      );
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new InternalServerErrorException('Failed to get user info');
    }
  }

  async forgotPassword(forgotPasswordDto: ForgotPasswordDto): Promise<void> {
    try {
      const user = await this.usersService.findByPhoneNumber(
        forgotPasswordDto.phoneNumber,
      );
      if (!user) {
        throw new NotFoundException('User not found');
      }

      this.logger.log(
        `Simulating password reset for user: ${forgotPasswordDto.phoneNumber}`,
      );
      await firebase
        .auth()
        .generatePasswordResetLink(user.email || forgotPasswordDto.phoneNumber);
    } catch (error) {
      this.logger.error(
        `Failed to process forgot password: ${error.message}`,
        error.stack,
      );
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new InternalServerErrorException(
        'Failed to process forgot password request',
      );
    }
  }

  async validateProfile(
    validateProfileDto: ValidateProfileDto,
    adminUser: UserResponseDto,
  ): Promise<UserResponseDto> {
    try {
      if (adminUser.role !== 'admin') {
        throw new UnauthorizedException('Only admins can validate profiles');
      }

      const user = await this.usersService.findById(validateProfileDto.userId);
      if (!user) {
        throw new NotFoundException('User not found');
      }

      if (user.role !== 'runner') {
        throw new BadRequestException('Only runner profiles can be validated');
      }

      const updatedUser = await this.usersService.update(
        validateProfileDto.userId,
        {
          isVerified: validateProfileDto.isVerified,
        },
      );

      await this.sendProfileValidationNotifications(updatedUser, adminUser);

      return updatedUser;
    } catch (error) {
      this.logger.error(
        `Failed to validate profile: ${error.message}`,
        error.stack,
      );
      if (
        error instanceof UnauthorizedException ||
        error instanceof NotFoundException ||
        error instanceof BadRequestException
      ) {
        throw error;
      }
      throw new InternalServerErrorException('Failed to validate profile');
    }
  }

  async validateUser(phoneNumber: string): Promise<UserResponseDto> {
    try {
      const user = await this.usersService.findByPhoneNumber(phoneNumber);
      if (!user) {
        throw new NotFoundException('User not found');
      }
      return user;
    } catch (error) {
      this.logger.error(
        `Failed to validate user: ${error.message}`,
        error.stack,
      );
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new InternalServerErrorException('Failed to validate user');
    }
  }

  async generateIdToken(
    body: GenerateIdTokenDto,
  ): Promise<{ idToken: string }> {
    const { phoneNumber } = body;

    if (!phoneNumber) {
      throw new BadRequestException('Phone number is required');
    }

    try {
      // Créer ou récupérer un utilisateur dans Firebase Auth
      let user;
      try {
        user = await firebase.auth().getUserByPhoneNumber(phoneNumber);
        this.logger.debug(`Utilisateur existant trouvé: ${user.uid}`);
      } catch (error) {
        if (error.code === 'auth/user-not-found') {
          user = await firebase.auth().createUser({
            phoneNumber: phoneNumber,
          });
          this.logger.debug(`Utilisateur créé: ${user.uid}`);
        } else {
          this.logger.error(
            `Erreur lors de la récupération de l'utilisateur: ${error.message}`,
          );
          throw error;
        }
      }

      // Générer un customToken pour cet utilisateur
      const customToken = await firebase.auth().createCustomToken(user.uid);
      this.logger.debug(`CustomToken généré: ${customToken}`);

      interface IdTokenResponse {
        idToken: string;
      }

      // Récupérer la clé API Firebase
      const apiKey = this.configService.get<string>(
        'firebase.apiKey',
        'AIzaSyBg0-DEPny1r7hkbyXdRjw1Z5JJu9mz6Ek',
      );
      this.logger.debug(`Clé API utilisée: ${apiKey}`);

      if (!apiKey) {
        throw new Error('Firebase API key is not defined');
      }

      // Échanger le customToken contre un idToken via l'API REST de Firebase
      const response = await fetch(
        `https://identitytoolkit.googleapis.com/v1/accounts:signInWithCustomToken?key=${apiKey}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            token: customToken,
            returnSecureToken: true,
          }),
        },
      );

      if (!response.ok) {
        const errorData = await response.json();
        this.logger.error(
          `Erreur de l'API Firebase: ${JSON.stringify(errorData)}`,
        );
        throw new Error(
          `HTTP error! status: ${response.status}, details: ${JSON.stringify(
            errorData,
          )}`,
        );
      }

      const data: IdTokenResponse = await response.json();
      const idToken = data.idToken;
      this.logger.debug(`idToken généré: ${idToken}`);

      return { idToken };
    } catch (error) {
      this.logger.error(
        `Échec de la génération de l'idToken: ${error.message}`,
      );
      throw new InternalServerErrorException(
        `Failed to generate idToken: ${error.message}`,
      );
    }
  }

  private async generateAccessToken(user: UserResponseDto): Promise<string> {
    const payload = { sub: user.id, role: user.role };
    return this.jwtService.sign(payload, { expiresIn: '1h' });
  }

  private async generateRefreshToken(user: UserResponseDto): Promise<string> {
    const payload = { sub: user.id, role: user.role };
    const refreshToken = this.jwtService.sign(payload, { expiresIn: '30d' });

    await this.refreshTokenModel.create({
      token: refreshToken,
      userId: user.id,
      expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    });

    return refreshToken;
  }

  private async sendProfileValidationNotifications(
    user: UserResponseDto,
    admin: UserResponseDto,
  ): Promise<void> {
    try {
      const statusMessage = user.isVerified ? 'verified' : 'rejected';

      await this.notificationQueue.add(
        {
          userId: user.id,
          message: `Your profile has been ${statusMessage} by admin ${admin.firstName} ${admin.lastName}.`,
        },
        { priority: 1 },
      );

      this.logger.log(
        `Notification queued for profile validation of user ${user.id}`,
      );
    } catch (error) {
      this.logger.error(
        `Failed to queue notification for profile validation of user ${user.id}: ${error.message}`,
        error.stack,
      );
    }
  }
}
