// ============================================================
// Firebase Admin SDK Initialization
// ============================================================
import admin from 'firebase-admin';

/**
 * Initialize Firebase Admin SDK using environment variables.
 * The private key is stored as a single-line string in .env with literal \n,
 * so we replace them with actual newlines.
 */
const initFirebase = () => {
  // Skip initialization if already initialized (e.g. hot-reload)
  if (admin.apps.length > 0) {
    console.log('🔥 Firebase Admin already initialized');
    return admin;
  }

  const projectId = process.env.FIREBASE_PROJECT_ID;
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
  const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n');

  if (!projectId || !clientEmail || !privateKey) {
    console.warn(
      '⚠️  Firebase Admin SDK credentials missing — auth will not work'
    );
    return admin;
  }

  try {
    admin.initializeApp({
      credential: admin.credential.cert({
        projectId,
        clientEmail,
        privateKey,
      }),
    });
    console.log('🔥 Firebase Admin initialized successfully');
  } catch (error) {
    console.error('❌ Firebase Admin initialization failed:', error.message);
  }

  return admin;
};

export default initFirebase;
export { admin };
