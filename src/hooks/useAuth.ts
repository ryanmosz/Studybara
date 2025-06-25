/**
 * @file useAuth.ts - Authentication hook
 * @description Provides convenient access to authentication context
 * @module hooks
 */

import { useContext } from 'react';
import { AuthContext } from '../contexts/AuthContext';

/**
 * Custom hook to access authentication context
 * @returns {AuthContextValue} Authentication context value
 * @throws {Error} If used outside of AuthProvider
 */
export const useAuth = () => {
  const context = useContext(AuthContext);
  
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  
  return context;
};

/**
 * Helper hook to check if user is authenticated
 * @returns {boolean} True if user is authenticated
 */
export const useIsAuthenticated = (): boolean => {
  const { user } = useAuth();
  return !!user;
};

/**
 * Helper hook to get current user profile
 * @returns {User | null} Current user or null
 */
export const useCurrentUser = () => {
  const { user } = useAuth();
  return user;
};

/**
 * Helper hook to check if auth is still loading
 * @returns {boolean} True if auth state is loading
 */
export const useAuthLoading = (): boolean => {
  const { loading } = useAuth();
  return loading;
}; 