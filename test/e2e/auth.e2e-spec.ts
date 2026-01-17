import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../../src/app.module';
import { MongooseModule } from '@nestjs/mongoose';
import * as firebase from 'firebase-admin';

jest.mock('firebase-admin');

describe('AuthController (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [
        AppModule,
        MongooseModule.forRoot('mongodb://localhost/done-test'),
      ],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(new ValidationPipe());
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('/auth/register (POST)', async () => {
    (firebase.auth as any).mockReturnValue({
      verifyIdToken: jest
        .fn()
        .mockResolvedValue({ phone_number: '+2251234567890' }),
    });

    const registerDto = {
      phoneNumber: '+2251234567890',
      role: 'client',
      idToken: 'valid-token',
      firstName: 'John',
      lastName: 'Doe',
    };

    const response = await request(app.getHttpServer())
      .post('/auth/register')
      .send(registerDto)
      .expect(201);

    expect(response.body).toHaveProperty('user');
    expect(response.body).toHaveProperty('token');
    expect(response.body.user.phoneNumber).toBe('+2251234567890');
  });
});
