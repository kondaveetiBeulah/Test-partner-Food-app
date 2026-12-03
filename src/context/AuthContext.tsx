import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  User,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  updateProfile,
  signOut as fbSignOut,
} from 'firebase/auth';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { auth, resolveCurrentUser } from '../services/firebase';

interface AuthContextType {
  user: User | null;
  uid: string;
  partnerPhone: string;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, fullName?: string) => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  uid: '',
  partnerPhone: '',
  isLoading: true,
  login: async () => {},
  register: async () => {},
  resetPassword: async () => {},
  signOut: async () => {},
});

function mapFirebaseAuthError(err: any): string {
  const code = err?.code || '';
  switch (code) {
    case 'auth/configuration-not-found':
    case 'auth/operation-not-allowed':
      return 'Email/Password authentication is not enabled in Firebase Console. Please enable it under Authentication > Sign-in method.';
    case 'auth/email-already-in-use':
      return 'This email is already registered. Please sign in instead.';
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/weak-password':
      return 'Password should be at least 6 characters long.';
    case 'auth/user-not-found':
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return 'Invalid email or password. Please check your credentials and try again.';
    case 'auth/too-many-requests':
      return 'Too many failed attempts. Please wait a moment and try again.';
    case 'auth/network-request-failed':
      return 'Network error. Please check your internet connection.';
    default:
      return err?.message || 'Authentication failed. Please try again.';
  }
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [uid, setUid] = useState<string>('');
  const [partnerPhone, setPartnerPhone] = useState<string>('+91 98765 00000');
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    let isMounted = true;

    async function initAuth() {
      try {
        const currentUser = await resolveCurrentUser();
        if (isMounted) {
          setUser(currentUser);
          setUid(currentUser ? currentUser.uid : '');
          if (currentUser?.phoneNumber) {
            setPartnerPhone(currentUser.phoneNumber);
          }
        }
      } catch (err) {
        console.warn('[AuthContext] Auth init warning:', err);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }

    initAuth();

    const unsubscribe = onAuthStateChanged(auth, (authUser) => {
      if (isMounted) {
        setUser(authUser);
        setUid(authUser ? authUser.uid : '');
        if (authUser?.phoneNumber) {
          setPartnerPhone(authUser.phoneNumber);
        }
        setIsLoading(false);
      }
    });

    return () => {
      isMounted = false;
      unsubscribe();
    };
  }, []);

  const login = async (email: string, password: string) => {
    try {
      const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
      setUser(cred.user);
      setUid(cred.user.uid);
    } catch (err: any) {
      throw new Error(mapFirebaseAuthError(err));
    }
  };

  const register = async (email: string, password: string, fullName?: string) => {
    try {
      const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
      if (fullName && fullName.trim()) {
        await updateProfile(cred.user, { displayName: fullName.trim() });
      }
      setUser(cred.user);
      setUid(cred.user.uid);
    } catch (err: any) {
      throw new Error(mapFirebaseAuthError(err));
    }
  };

  const resetPassword = async (email: string) => {
    try {
      await sendPasswordResetEmail(auth, email.trim());
    } catch (err: any) {
      throw new Error(mapFirebaseAuthError(err));
    }
  };

  const signOut = async () => {
    try {
      await fbSignOut(auth);
      await AsyncStorage.clear();
      setUser(null);
      setUid('');
    } catch (err) {
      console.error('[AuthContext] signOut error:', err);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        uid,
        partnerPhone,
        isLoading,
        login,
        register,
        resetPassword,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth() {
  return useContext(AuthContext);
}
