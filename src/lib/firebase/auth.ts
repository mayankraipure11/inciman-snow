'use server';

import { auth } from '@/lib/firebase/config';
import { GoogleAuthProvider, signInWithPopup, signOut } from 'firebase/auth';

export async function signInWithGoogle() {
  const provider = new GoogleAuthProvider();
  try {
    const userCredential = await signInWithPopup(auth, provider);
    return JSON.parse(JSON.stringify(userCredential.user));
  } catch (error) {
    console.error('Error signing in with Google:', error);
    return null;
  }
}

export async function signOutUser() {
  try {
    await signOut(auth);
  } catch (error) {
    console.error('Error signing out:', error);
  }
}
