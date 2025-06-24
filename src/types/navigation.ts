/**
 * @file navigation.ts - Navigation type definitions
 * @description TypeScript types for React Navigation stack and tab navigators
 * @module types/navigation
 */

import { NavigatorScreenParams } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';

/**
 * Auth stack navigation params
 */
export type AuthStackParamList = {
  LoginScreen: undefined;
  SignupScreen: undefined;
};

/**
 * Main tab navigation params
 */
export type MainTabParamList = {
  Camera: undefined;
  Groups: undefined;
  Profile: undefined;
};

/**
 * Root stack navigation params
 */
export type RootStackParamList = {
  Auth: NavigatorScreenParams<AuthStackParamList>;
  MainTabs: NavigatorScreenParams<MainTabParamList>;
};

/**
 * Navigation prop types for screens
 */
export type LoginScreenProps = NativeStackScreenProps<AuthStackParamList, 'LoginScreen'>;
export type SignupScreenProps = NativeStackScreenProps<AuthStackParamList, 'SignupScreen'>;

/**
 * Root navigation prop for navigating between auth and main app
 */
export type RootNavigationProp = NativeStackScreenProps<RootStackParamList>['navigation']; 