'use client';

import { firebaseConfig } from '@/firebase/config';
import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app';
import { getAuth, connectAuthEmulator } from 'firebase/auth';
import { getFirestore, connectFirestoreEmulator } from 'firebase/firestore';

// IMPORTANT: DO NOT MODIFY THIS FUNCTION
export function initializeFirebase() {
  const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
  return getSdks(app);
}

export function getSdks(firebaseApp: FirebaseApp) {
  const auth = getAuth(firebaseApp);
  const firestore = getFirestore(firebaseApp);

  if (process.env.NEXT_PUBLIC_EMULATOR_HOST) {
    // It's important to check if the emulators are already running to avoid re-connecting.
    // The connect*Emulator functions throw an error if you try to connect to an already connected emulator.
    // The _isInitialized property is an internal flag that we can use to check this.
    // @ts-expect-error
    if (!auth.emulatorConfig) {
      connectAuthEmulator(auth, `http://${process.env.NEXT_PUBLIC_EMULATOR_HOST}:9099`, {
        disableWarnings: true,
      });
    }
    // @ts-expect-error
    if (!firestore._settings.host) {
      connectFirestoreEmulator(
        firestore,
        process.env.NEXT_PUBLIC_EMULATOR_HOST,
        8080
      );
    }
  }

  return {
    firebaseApp,
    auth,
    firestore,
  };
}


export * from './provider';
export * from './client-provider';
export * from './firestore/use-collection';
export * from './firestore/use-doc';
export * from './non-blocking-updates';
export * from './non-blocking-login';
export * from './errors';
export * from './error-emitter';