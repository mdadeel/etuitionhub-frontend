// Firebase web config is fetched once from GET /api/config (public client key;
// security is enforced by Firebase Auth + backend token verification).
import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getClientConfig } from '../config/clientConfig';

let initPromise = null;

export const getFirebase = () => {
  if (!initPromise) {
    initPromise = getClientConfig()
      .then((config) => {
        const firebaseConfig = config.firebase;
        if (!firebaseConfig?.apiKey || !firebaseConfig?.projectId) {
          throw new Error('Incomplete Firebase config from /api/config');
        }
        const app = initializeApp(firebaseConfig);
        return { app, auth: getAuth(app) };
      })
      .catch((err) => {
        initPromise = null;
        throw err;
      });
  }
  return initPromise;
};
