import { initializeApp } from 'firebase/app';
import {
  getAuth,
  signInWithPhoneNumber,
  RecaptchaVerifier,
} from 'firebase/auth';

const firebaseConfig = {
  apiKey: 'AIzaSyBg0-DEPny1r7hkbyXdRjw1Z5JJu9mz6Ek',
  authDomain: 'instagram-65656.firebaseapp.com',
  databaseURL: 'https://instagram-65656-default-rtdb.firebaseio.com',
  projectId: 'instagram-65656',
  storageBucket: 'instagram-65656.firebasestorage.app',
  messagingSenderId: '354607900854',
  appId: '1:354607900854:web:d4343e4e5a044d3b1b5e17',
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

// Simuler un RecaptchaVerifier (nécessite un navigateur)
const recaptchaVerifier = new RecaptchaVerifier(
  'recaptcha-container',
  {},
  auth,
);

const phoneNumber = '+2250777596686'; // Remplace par ton numéro de téléphone
signInWithPhoneNumber(auth, phoneNumber, recaptchaVerifier)
  .then((confirmationResult) => {
    // Demander l'OTP à l'utilisateur (via SMS)
    const code = prompt('Enter the OTP sent to your phone:');
    return confirmationResult.confirm(code);
  })
  .then((result) => {
    console.log('User signed in:', result.user);
    result.user.getIdToken().then((idToken) => {
      console.log('idToken:', idToken);
    });
  })
  .catch((error) => {
    console.error('Error during sign-in:', error);
  });
