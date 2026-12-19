'use client';

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useClerk, useUser } from '@clerk/nextjs';
import { AVATAR_STORAGE_KEY, DEFAULT_AVATAR, sanitizeAvatarConfig } from '@/lib/avatarConfig';
import { ensureUserProfile, saveUserAvatarAndName } from '@/lib/quizService';
import type { AppUser, AvatarConfig, UserProfile } from '@/lib/types';

interface AuthContextValue {
  user: AppUser | null;
  profile: UserProfile | null;
  authReady: boolean;
  avatarConfig: AvatarConfig;
  displayName: string;
  signingIn: boolean;
  authError: string | null;
  signInWithGoogle: () => Promise<void>;
  logOut: () => Promise<void>;
  setLocalAvatar: (next: AvatarConfig) => void;
  setLocalDisplayName: (next: string) => void;
  persistAvatarAndName: (name: string, config: AvatarConfig) => Promise<void>;
  setProfileState: (next: UserProfile) => void;
  clearAuthError: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

interface LoadedProfile {
  userId: string;
  profile: UserProfile;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const { user: clerkUser, isLoaded, isSignedIn } = useUser();
  const clerk = useClerk();

  const [loadedProfile, setLoadedProfile] = useState<LoadedProfile | null>(null);
  const [failedUserId, setFailedUserId] = useState<string | null>(null);
  const [avatarConfig, setAvatarConfig] = useState<AvatarConfig>(DEFAULT_AVATAR);
  const [displayName, setDisplayName] = useState('Explorer');
  const [signingIn, setSigningIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const user = useMemo<AppUser | null>(() => {
    if (!isLoaded || !isSignedIn || !clerkUser) return null;
    const email =
      clerkUser.primaryEmailAddress?.emailAddress ??
      clerkUser.emailAddresses?.[0]?.emailAddress ??
      null;
    const fullName = [clerkUser.firstName, clerkUser.lastName].filter(Boolean).join(' ').trim();
    return {
      uid: clerkUser.id,
      email,
      displayName: fullName || clerkUser.username || (email ? email.split('@')[0] : null),
      photoURL: clerkUser.imageUrl ?? null,
    };
  }, [clerkUser, isLoaded, isSignedIn]);

  const profile =
    user && loadedProfile && loadedProfile.userId === user.uid ? loadedProfile.profile : null;

  const authReady =
    isLoaded && (!user || profile !== null || failedUserId === user.uid);

  // Hydrate guest avatar from localStorage on client mount
  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      if (!active) return;
      try {
        const saved = window.localStorage.getItem(AVATAR_STORAGE_KEY);
        if (saved) {
          const parsed = JSON.parse(saved) as Partial<AvatarConfig> & { displayName?: string };
          setAvatarConfig(sanitizeAvatarConfig(parsed));
          if (parsed.displayName && typeof parsed.displayName === 'string') {
            setDisplayName(parsed.displayName.slice(0, 40));
          }
        }
      } catch {
        // ignore storage errors
      }
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!isLoaded || !user) return;
    let cancelled = false;
    const userId = user.uid;

    (async () => {
      try {
        let localDraft: AvatarConfig | undefined;
        try {
          const saved = window.localStorage.getItem(AVATAR_STORAGE_KEY);
          if (saved) {
            localDraft = sanitizeAvatarConfig(JSON.parse(saved) as Partial<AvatarConfig>);
          }
        } catch {
          // ignore
        }
        const loaded = await ensureUserProfile(user, localDraft);
        if (cancelled) return;
        setLoadedProfile({ userId, profile: loaded });
        setAvatarConfig(sanitizeAvatarConfig(loaded.avatarConfig));
        setDisplayName(loaded.displayName);
      } catch (err) {
        if (cancelled) return;
        setFailedUserId(userId);
        setAuthError(err instanceof Error ? err.message : 'Unable to load player profile.');
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [isLoaded, user]);

  const setProfileState = useCallback(
    (next: UserProfile) => {
      setLoadedProfile({ userId: next.userId, profile: next });
    },
    [],
  );

  const signInWithGoogle = useCallback(async () => {
    setSigningIn(true);
    setAuthError(null);
    try {
      window.location.assign('/sign-in');
    } catch {
      setAuthError('Could not open the sign-in page. Please try again.');
      setSigningIn(false);
    }
  }, []);

  const logOut = useCallback(async () => {
    setAuthError(null);
    await clerk.signOut();
    window.location.assign('/');
  }, [clerk]);

  const setLocalAvatar = useCallback((next: AvatarConfig) => {
    const clean = sanitizeAvatarConfig(next);
    setAvatarConfig(clean);
    try {
      window.localStorage.setItem(AVATAR_STORAGE_KEY, JSON.stringify({ ...clean }));
    } catch {
      // ignore
    }
  }, []);

  const setLocalDisplayName = useCallback((next: string) => {
    setDisplayName(next.slice(0, 40));
  }, []);

  const persistAvatarAndName = useCallback(
    async (name: string, config: AvatarConfig) => {
      const cleanName = (name.trim() || 'Explorer').slice(0, 40);
      const cleanConfig = sanitizeAvatarConfig(config);
      setDisplayName(cleanName);
      setAvatarConfig(cleanConfig);
      try {
        window.localStorage.setItem(
          AVATAR_STORAGE_KEY,
          JSON.stringify({ ...cleanConfig, displayName: cleanName }),
        );
      } catch {
        // ignore
      }
      if (user && profile) {
        await saveUserAvatarAndName(user.uid, cleanName, cleanConfig);
        setProfileState({ ...profile, displayName: cleanName, avatarConfig: cleanConfig });
      }
    },
    [user, profile, setProfileState],
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        authReady,
        avatarConfig,
        displayName,
        signingIn,
        authError,
        signInWithGoogle,
        logOut,
        setLocalAvatar,
        setLocalDisplayName,
        persistAvatarAndName,
        setProfileState,
        clearAuthError: () => setAuthError(null),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
