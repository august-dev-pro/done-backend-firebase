import * as admin from 'firebase-admin';
import { ConfigService } from '@nestjs/config';

export const initializeFirebase = (configService: ConfigService) => {
  const privateKey = configService.get<string>('FIREBASE_PRIVATE_KEY')!;
  const firebaseConfig = {
    credential: admin.credential.cert({
      projectId: configService.get<string>('FIREBASE_PROJECT_ID'),
      privateKey: privateKey.replace(/\\n/g, '\n'),
      clientEmail: configService.get<string>('FIREBASE_CLIENT_EMAIL'),
    }),
    databaseURL: configService.get<string>('FIREBASE_DATABASE_URL'),
  };

  admin.initializeApp(firebaseConfig);
};