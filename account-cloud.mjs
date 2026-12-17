import { firebaseConfig, accountConfig } from './account-config.mjs';

// Settle the workspace identity before the app exposes local records. Once
// a visit starts in guest mode, retry on reload so open work never changes scope.
const startupBudgetMs = 3500;
const unavailable = { auth: null, db: null, authApi: {}, firestore: {} };

async function connect(signal) {
  const [appApi, authApi, firestore] = await Promise.all([
    import('https://www.gstatic.com/firebasejs/13.0.0/firebase-app.js'),
    import('https://www.gstatic.com/firebasejs/13.0.0/firebase-auth.js'),
    import('https://www.gstatic.com/firebasejs/13.0.0/firebase-firestore.js')
  ]);
  if (signal.aborted) return unavailable;

  const app = appApi.initializeApp(firebaseConfig);
  const auth = authApi.getAuth(app);
  const db = firestore.getFirestore(app);
  if (accountConfig.emulators && ['localhost', '127.0.0.1'].includes(location.hostname)) {
    authApi.connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true });
    firestore.connectFirestoreEmulator(db, '127.0.0.1', 8080);
  }
  if (accountConfig.appCheckSiteKey) {
    const appCheck = await import('https://www.gstatic.com/firebasejs/13.0.0/firebase-app-check.js');
    if (signal.aborted) return unavailable;
    appCheck.initializeAppCheck(app, {
      provider: new appCheck.ReCaptchaEnterpriseProvider(accountConfig.appCheckSiteKey),
      isTokenAutoRefreshEnabled: true
    });
  }

  await auth.authStateReady();
  return { auth, db, authApi, firestore };
}

async function startCloud() {
  const startup = new AbortController();
  let timer;
  try {
    return await Promise.race([
      connect(startup.signal),
      new Promise(resolve => {
        timer = setTimeout(() => {
          startup.abort();
          resolve(unavailable);
        }, startupBudgetMs);
      })
    ]);
  } catch {
    return unavailable;
  } finally {
    clearTimeout(timer);
  }
}

export const { auth, db, authApi, firestore } = await startCloud();
