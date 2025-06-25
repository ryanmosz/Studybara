/**
 * @file AuthContext.tsx - Global authentication state management
 * @description Provides authentication context with user session persistence and auth functions
 * @module contexts
 */

import React, { createContext, useState, useEffect, ReactNode } from 'react';
import { User, Session, AuthError } from '@supabase/supabase-js';
import { supabase } from '../services/supabase';
import { Alert } from 'react-native';

/**
 * Authentication context value interface
 */
interface AuthContextValue {
  /** Current authenticated user */
  user: User | null;
  /** Current session object */
  session: Session | null;
  /** Loading state during auth operations */
  loading: boolean;
  /** Sign in with email and password */
  signIn: (email: string, password: string) => Promise<{ user: User | null; error: AuthError | null }>;
  /** Sign up with email, password, and username */
  signUp: (email: string, password: string, username: string) => Promise<{ user: User | null; error: AuthError | null }>;
  /** Sign out current user */
  signOut: () => Promise<void>;
  /** Refresh current session */
  refreshSession: () => Promise<void>;
}

/**
 * Authentication context
 */
export const AuthContext = createContext<AuthContextValue | undefined>(undefined);

/**
 * Authentication provider props
 */
interface AuthProviderProps {
  children: ReactNode;
}

/**
 * Authentication provider component
 * @param {AuthProviderProps} props - Provider props with children
 * @returns {React.ReactElement} Auth provider wrapper
 */
export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  /**
   * Initialize auth state and set up listeners
   */
  useEffect(() => {
    console.log('AuthContext: Initializing auth state');
    
    // Get initial session
    const initializeAuth = async () => {
      try {
        const { data: { session: currentSession }, error } = await supabase.auth.getSession();
        
        if (error) {
          console.error('AuthContext: Error getting session:', error);
          // Check if it's a network error
          if (error.message?.includes('fetch')) {
            Alert.alert(
              'Connection Error',
              'Unable to connect to the server. Please check your internet connection.',
              [{ text: 'OK' }]
            );
          }
        } else if (currentSession) {
          console.log('AuthContext: Found existing session for user:', currentSession.user.id);
          setSession(currentSession);
          setUser(currentSession.user);
        } else {
          console.log('AuthContext: No existing session found');
        }
      } catch (error) {
        console.error('AuthContext: Unexpected error during initialization:', error);
        // Network error fallback
        Alert.alert(
          'Network Error',
          'Failed to initialize. Please check your connection and restart the app.',
          [{ text: 'OK' }]
        );
      } finally {
        setLoading(false);
      }
    };

    initializeAuth();

    // Set up auth state change listener
    const { data: authListener } = supabase.auth.onAuthStateChange(async (event, currentSession) => {
      console.log('AuthContext: Auth state changed:', event);
      
      // Handle specific auth events
      switch (event) {
        case 'SIGNED_IN':
          console.log('AuthContext: User signed in');
          break;
        case 'SIGNED_OUT':
          console.log('AuthContext: User signed out');
          break;
        case 'TOKEN_REFRESHED':
          console.log('AuthContext: Token refreshed');
          break;
        case 'USER_UPDATED':
          console.log('AuthContext: User updated');
          break;
      }
      
      if (currentSession) {
        setSession(currentSession);
        setUser(currentSession.user);
      } else {
        setSession(null);
        setUser(null);
      }
      
      setLoading(false);
    });

    // Cleanup subscription
    return () => {
      authListener?.subscription.unsubscribe();
    };
  }, []);

  /**
   * Sign in with email and password
   * @param {string} email - User email
   * @param {string} password - User password
   * @returns {Promise<{user: User | null, error: AuthError | null}>} Result object
   */
  const signIn = async (email: string, password: string) => {
    console.log('AuthContext: Sign in attempt for:', email);
    
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) {
        console.error('AuthContext: Sign in error:', error);
        return { user: null, error };
      }

      console.log('AuthContext: Sign in successful');
      return { user: data.user, error: null };
    } catch (error) {
      console.error('AuthContext: Unexpected sign in error:', error);
      return { 
        user: null, 
        error: { 
          message: 'An unexpected error occurred during sign in',
          status: 500,
          __isAuthError: true
        } as AuthError 
      };
    }
  };

  /**
   * Sign up with email, password, and username
   * @param {string} email - User email
   * @param {string} password - User password
   * @param {string} username - Desired username
   * @returns {Promise<{user: User | null, error: AuthError | null}>} Result object
   */
  const signUp = async (email: string, password: string, username: string) => {
    console.log('AuthContext: Sign up attempt for:', email);
    
    try {
      // First, sign up the user
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: {
            username: username.trim(),
          },
        },
      });

      if (error) {
        console.error('AuthContext: Sign up error:', error);
        return { user: null, error };
      }

      if (data.user) {
        console.log('AuthContext: Sign up successful, creating profile');
        
        // Create profile record
        const { error: profileError } = await supabase
          .from('profiles')
          .insert({
            id: data.user.id,
            username: username.trim(),
            display_name: username.trim(),
          });

        if (profileError) {
          console.error('AuthContext: Error creating profile:', profileError);
          // Note: User is created but profile failed - handle this case
          Alert.alert(
            'Profile Creation Failed',
            'Your account was created but profile setup failed. Please contact support.'
          );
        }
      }

      return { user: data.user, error: null };
    } catch (error) {
      console.error('AuthContext: Unexpected sign up error:', error);
      return { 
        user: null, 
        error: { 
          message: 'An unexpected error occurred during sign up',
          status: 500,
          __isAuthError: true
        } as AuthError 
      };
    }
  };

  /**
   * Sign out current user
   */
  const signOut = async () => {
    console.log('AuthContext: Sign out initiated');
    
    try {
      const { error } = await supabase.auth.signOut();
      
      if (error) {
        console.error('AuthContext: Sign out error:', error);
        throw error;
      }
      
      console.log('AuthContext: Sign out successful');
      // State will be updated by auth state change listener
    } catch (error) {
      console.error('AuthContext: Unexpected sign out error:', error);
      Alert.alert('Error', 'Failed to sign out. Please try again.');
      throw error;
    }
  };

  /**
   * Refresh the current session
   */
  const refreshSession = async () => {
    console.log('AuthContext: Refreshing session');
    
    try {
      const { data, error } = await supabase.auth.refreshSession();
      
      if (error) {
        console.error('AuthContext: Session refresh error:', error);
        throw error;
      }
      
      if (data.session) {
        console.log('AuthContext: Session refreshed successfully');
        setSession(data.session);
        setUser(data.session.user);
      }
    } catch (error) {
      console.error('AuthContext: Unexpected session refresh error:', error);
      // If refresh fails, user might need to log in again
      await signOut();
    }
  };

  const value: AuthContextValue = {
    user,
    session,
    loading,
    signIn,
    signUp,
    signOut,
    refreshSession,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}; 