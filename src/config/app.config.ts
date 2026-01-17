export const appConfig = () => ({
  port: process.env.PORT || 3000,
  mongodb: {
    uri: process.env.MONGODB_URI || 'mongodb://localhost/done',
  },
  jwt: {
    secret: process.env.JWT_SECRET || 'default-secret', // À sécuriser en production
    expiresIn: process.env.JWT_EXPIRES_IN || '1h',
  },
  firebase: {
    projectId: process.env.FIREBASE_PROJECT_ID || '',
    privateKey: process.env.FIREBASE_PRIVATE_KEY || '',
    clientEmail: process.env.FIREBASE_CLIENT_EMAIL || '',
  },
});
