import * as firebase from 'firebase-admin';
import * as dotenv from 'dotenv';

// Charger les variables d'environnement depuis .env
dotenv.config();

// Configuration Firebase
const firebaseConfig = {
  apiKey: process.env.FIREBASE_API_KEY,
  authDomain: process.env.FIREBASE_AUTH_DOMAIN,
  databaseURL: process.env.FIREBASE_DATABASE_URL,
  projectId: process.env.FIREBASE_PROJECT_ID,
  storageBucket: process.env.FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.FIREBASE_APP_ID,
};
console.log(firebaseConfig);

if (!firebase.apps.length) {
  firebase.initializeApp({
    credential: firebase.credential.cert({
      projectId: firebaseConfig.projectId,
      clientEmail:
        process.env.FIREBASE_CLIENT_EMAIL ||
        'firebase-adminsdk-4k019@instagram-65656.iam.gserviceaccount.com',
      privateKey: (
        process.env.FIREBASE_PRIVATE_KEY ||
        '-----BEGIN PRIVATE KEY-----\nMIIEvQIBADANBgkqhkiG9w0BAQEFAASCBKcwggSjAgEAAoIBAQDlJAVUNIp9gLhH\nz7R85/Oq1qjpmcN9O6EMlyCHY9WfelhdyyIlX1qLwP+1vCA4RtIhWQIRHF1rdHeL\nrN8mr6ESMTEJDLi73SV7+F8jItWcnRVsJySPrreTtmFWrLRMUzjhCraequXrelGt\nrz4UsEPdLzZPt+MVhwKgK+XN2fIESblXa1zWD5yBfoV35MTH6LF6iYH4nfA2AVbB\nwxztR2fTEfdZieg0U3eAI1grn5eCO3oBS4Dp5xhOPls3utme0RtudGUj8e08NrZn\nIr/V1EiDkoOvvXOl9XmLyNHuS4T+TSdFpduzmuLWXC+liSECdTiBObTgFXUh2V+I\n/vAemH8LAgMBAAECggEAEojAWZhKX25q+XwGeFf2sKneTc7fLiEFnNQYkHr1y4mE\n3klRAL7evxEkXdnSrVqlIodlkGa/87Ie/VBFWIa6O5N5COdbhe6UWpuzbk8iAiH+\nmpnr7idOuAb3hqA/kTDmF+Xa8aiXIl3pf2f+WIQNaTWpafdQyev6vWPvmZ/4YHpC\n6ftSx6ZWB8rST3rbX2Guy8MJ/F3+59Sf344nuAaQaUYRu5Nza19BU/MqOrBG2gpX\nqwGg93+4QYQ6I6Uez5GgL4mx3wMbN9i3xl3vSv/wozoI4xcj9Q0YAs2Z/4ZTXlHp\nKXkzDMRured9m0RhxkqiMuSGBWo5QQUAHFDiFYodUQKBgQDol/KQeyfridTyYQiV\nmTRFgjQarHbmy7jRcAvqDUUQjDDvBsejccJ9mqdjoGRxJUhsfHoD5nnv3/Q+vcC4\nc+0Zpj2N3nK3sbuawRk4Xe2LLF42qciZcFJ63pGTdzzyPCZB1hN4bBemGMR5wUJW\nw2u949DAoE8pjXDFUqrFJyAMSQKBgQD8Mx8hTarPPaVR4SaDljGKLgsLeSmI6p6w\ne/ht1O+6I9f0AlevyQ2iYUh3bKMlen7HI6/tGEF2/eON02cathj++SP8qgsmhi+Y\nrKrX7WLq+CGz4X58B4O/FHwFw2RlCtGvO5dijnrQEMr5B8WzkHy66lqRJ8Lh50RH\nqiKZoiCoswKBgQCSMEaF5tItaYENIk3J8PP4qCBlj3ZgEzVDdcAXSGXbQ7HR2hoK\nMYsDdPu2U24t6zf877Ok1exYBxO1h4AkrsAcOe9ARsslh7EZUDqwweB2c9l3U/k/\n72f30AIBhJUqzwFgqdOtAYtPmwuKVxyB+euy+wgOufNnc32omA+7QJ8U+QKBgF2C\n5wwGLEtjZCUUAp/P1NaTc+zxJAFsXSK7FMZEqg6us6f6JmE7fx6yS5hcY7HF1bQo\n+1ZCJCPmx7USqawx0NrZrgpFUpUaNBO8Eiy2DHNrRbPY7Hk4oBT9l27boCIG/PCo\ne91DTy5Oy7PCuf92l4kG1EX2JEB2685WuzWT8+AZAoGAUYYyXshpQayZVG2QR4Z0\nhi7L5oDLcg3oqT98pdHh8JlQdp6grvc12zSFlPlVevHrGm5ElAbiNthBTj2zvOGF\nGrH75RsHaXKVsMarLFNjlovlVanSMtf11dgvnXyxAGPwPiyj4TAo55cdYTPw4ypi\nK7G4VQl4n8vKCnkAdaS0g9Y=\n-----END PRIVATE KEY-----\n'
      ).replace(/\\n/g, '\n'),
    }),
    databaseURL:
      process.env.FIREBASE_DATABASE_URL ||
      'https://instagram-65656-default-rtdb.firebaseio.com',
  });
}

async function generateCustomToken() {
  try {
    // Créer un utilisateur de test avec un numéro de téléphone
    const phoneNumber = '+2251234567890'; // Numéro de test
    let user;

    try {
      user = await firebase.auth().getUserByPhoneNumber(phoneNumber);
      console.log('Utilisateur existant trouvé:', user.uid);
    } catch (error) {
      if (error.code === 'auth/user-not-found') {
        user = await firebase.auth().createUser({
          phoneNumber: phoneNumber,
        });
        console.log('Utilisateur créé:', user.uid);
      } else {
        throw error;
      }
    }

    // Générer un customToken pour cet utilisateur
    const customToken = await firebase.auth().createCustomToken(user.uid);
    console.log('Custom Token:', customToken);

    return customToken;
  } catch (error) {
    console.error('Erreur lors de la génération du customToken:', error);
    throw error;
  }
}

generateCustomToken().catch(console.error);
