'use client';

import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { User, Session, AuthChangeEvent } from '@supabase/supabase-js';
import { createClientComponentClient } from '@supabase/auth-helpers-nextjs';
import type { AuthContextType } from './auth-types';

const AuthContext = createContext<AuthContextType | undefined>(undefined);

function isSameUserIdentity(prev: User | null, next: User | null): boolean {
  if (prev === next) return true;
  if (!prev || !next) return false;
  return (
    prev.id === next.id &&
    prev.email === next.email &&
    prev.user_metadata?.username === next.user_metadata?.username &&
    prev.user_metadata?.recovery_email === next.user_metadata?.recovery_email
  );
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [username, setUsername] = useState<string | null>(null);
  const supabase = useMemo(() => createClientComponentClient(), []);

  useEffect(() => {
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event: AuthChangeEvent, nextSession: Session | null) => {
      try {
        const nextUser = nextSession?.user ?? null;

        setSession((prev) =>
          prev?.access_token === nextSession?.access_token ? prev : nextSession
        );
        setUser((prev) => (isSameUserIdentity(prev, nextUser) ? prev : nextUser));
        setUsername((prev) => {
          const nextName = nextUser?.user_metadata?.username ?? null;
          return prev === nextName ? prev : nextName;
        });
        setIsLoading(false);

        // Only show session-expired message for unexpected sign-out, not intentional logout
        if (event === 'SIGNED_OUT' && !nextSession) {
          const intentionalLogout = sessionStorage.getItem('intentional_logout');
          if (intentionalLogout) {
            sessionStorage.removeItem('intentional_logout');
            window.location.href = '/auth/signin';
          } else {
            window.location.href = '/auth/signin?message=' + encodeURIComponent('Session expired. Sign in again.');
          }
        }
      } catch {
        setIsLoading(false);
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [supabase]);

  const signUp = async (email: string, password: string, username?: string, recoveryEmail?: string) => {
    try {
      const metadata: Record<string, string> = {};
      if (username) metadata.username = username;
      if (recoveryEmail) metadata.recovery_email = recoveryEmail.trim().toLowerCase();

      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: Object.keys(metadata).length > 0 ? { data: metadata } : undefined,
      });
      return { data, error };
    } catch (error) {
      return { data: null, error: error as Error };
    }
  };

  const signIn = async (email: string, password: string) => {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      return { data, error };
    } catch (error) {
      return { data: null, error: error as Error };
    }
  };

  const signOut = async () => {
    try {
      sessionStorage.setItem('intentional_logout', 'true');
      await supabase.auth.signOut();
    } catch {
      // Handled via auth state listener
    }
  };

  const value = {
    user,
    session,
    isLoading,
    username,
    signUp,
    signIn,
    signOut,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
