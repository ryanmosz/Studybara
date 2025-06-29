/**
 * @file LoginScreen.tsx - User login interface
 * @description Login screen with email/password authentication and test user bypass
 * @module screens/auth
 */

import React, { useState } from 'react';
import {
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
  TouchableOpacity,
  Pressable,
  Image,
  View,
} from 'react-native';
import {
  Box,
  VStack,
  FormControl,
  Input,
  Button,
  Text,
  Heading,
  HStack,
  Divider,
  useToast,
  Toast,
  ToastTitle,
  InputField,
  InputSlot,
  Icon,
} from '@gluestack-ui/themed';
import { EyeIcon, EyeOffIcon } from 'lucide-react-native';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { LoginScreenProps } from '../../types/navigation';
import { dayTheme, nightTheme } from '../../constants/themes';
import { useAuth } from '../../hooks/useAuth';

/**
 * LoginScreen component for user authentication
 * @param {LoginScreenProps} props - Navigation props
 * @returns {React.ReactElement} Login screen component
 */
export const LoginScreen: React.FC<LoginScreenProps> = ({ navigation }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loginLoading, setLoginLoading] = useState(false);
  const [demoLoading, setDemoLoading] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const toast = useToast();
  const { signIn } = useAuth();

  /**
   * Validates email format using regex
   * @param {string} email - Email to validate
   * @returns {boolean} True if valid email format
   */
  const validateEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  /**
   * Validates form inputs before submission
   * @returns {boolean} True if form is valid
   */
  const validateForm = (): boolean => {
    const newErrors: { email?: string; password?: string } = {};

    if (!email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!validateEmail(email)) {
      newErrors.email = 'Please enter a valid email';
    }

    if (!password) {
      newErrors.password = 'Password is required';
    }
    // Note: No password length validation on login - only on signup

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  /**
   * Handles user login with email and password
   */
  const handleLogin = async () => {
    console.log('Login attempt with email:', email);

    if (!validateForm()) {
      console.log('Form validation failed');
      return;
    }

    setLoginLoading(true);
    try {
      const { user, error } = await signIn(email.trim(), password);

      if (error) {
        console.error('Login error:', error);
        
        // Check if it's a network error
        const isNetworkError = error.message?.toLowerCase().includes('fetch') || 
                              error.message?.toLowerCase().includes('network') ||
                              error.message?.toLowerCase().includes('internet');
        
        const errorMessage = isNetworkError 
          ? 'Network request failed. Please check your internet connection.' 
          : `Login failed: ${error.message}`;
        
        toast.show({
          placement: 'top',
          render: ({ id }) => (
            <Toast nativeID={`toast-${id}`} variant="accent" action="error">
              <ToastTitle>{errorMessage}</ToastTitle>
            </Toast>
          ),
        });
        return;
      }

      if (user) {
        console.log('Login successful, user ID:', user.id);
        
        // Show success message
        toast.show({
          placement: 'top',
          render: ({ id }) => (
            <Toast nativeID={`toast-${id}`} variant="accent" action="success">
              <ToastTitle>Welcome back!</ToastTitle>
            </Toast>
          ),
        });
        
        // Navigation will be handled automatically by auth state change
      }
    } catch (error) {
      console.error('Unexpected error during login:', error);
      Alert.alert('Error', 'An unexpected error occurred. Please try again.');
    } finally {
      setLoginLoading(false);
    }
  };

  /**
   * Handles test user login for demo purposes
   */
  const handleTestUserLogin = async (testUser: 'bob' | 'a') => {
    console.log(`Demo user login activated for ${testUser}`);
    
    // Use real demo credentials
    const demoEmail = testUser === 'bob' ? 'b@test.com' : 'a@test.com';
    const demoPassword = '123456';
    
    setDemoLoading(true);
    try {
      const { user, error } = await signIn(demoEmail, demoPassword);

      if (error) {
        console.error('Demo login error:', error);
        
        // Check if it's a network error
        const isNetworkError = error.message?.toLowerCase().includes('fetch') || 
                              error.message?.toLowerCase().includes('network') ||
                              error.message?.toLowerCase().includes('internet');
        
        const errorMessage = isNetworkError 
          ? 'Network request failed. Please check your internet connection.'
          : 'Demo user not set up. Please create demo user in Supabase.';
        
        toast.show({
          placement: 'top',
          render: ({ id }) => (
            <Toast nativeID={`toast-${id}`} variant="accent" action="error">
              <ToastTitle>{errorMessage}</ToastTitle>
            </Toast>
          ),
        });
        return;
      }

      if (user) {
        console.log('Demo login successful, user ID:', user.id);
        // Navigation will be handled automatically by auth state change
      }
    } catch (error: any) {
      console.error('Unexpected error during demo login:', error);
      
      // Check if it's a network error
      const isNetworkError = error?.message?.toLowerCase().includes('fetch') || 
                            error?.message?.toLowerCase().includes('network') ||
                            error?.message?.toLowerCase().includes('internet');
      
      const errorMessage = isNetworkError 
        ? 'Network request failed. Please check your internet connection.'
        : 'Demo user is not set up. Please follow the setup instructions.';
      
      Alert.alert('Error', errorMessage);
    } finally {
      setDemoLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <Box style={styles.content}>
          <VStack space="2xl" style={styles.formContainer}>
            {/* Logo and Title */}
            <VStack space="sm" style={styles.header}>
              <Image 
                source={require('../../../assets/studybara-transparent.png')}
                style={styles.logo}
                resizeMode="contain"
              />
              <Heading size="3xl" style={styles.title}>
                Studybara
              </Heading>
              <HStack space="xs" style={styles.subtitleContainer}>
                <Text size="lg" style={[styles.subtitle, { color: dayTheme.colors.primary }]}>
                  Study hard.
                </Text>
                <Text size="lg" style={[styles.subtitle, { color: nightTheme.colors.primary }]}>
                  Have fun 🎉
                </Text>
              </HStack>
            </VStack>

            {/* Login Form */}
            <VStack space="xl">
              <FormControl isInvalid={!!errors.email}>
                <FormControl.Label>
                  <Text>Email</Text>
                </FormControl.Label>
                <Input size="lg" variant="outline">
                  <InputField
                    placeholder="student@university.edu"
                    value={email}
                    onChangeText={setEmail}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoComplete="email"
                  />
                </Input>
                {errors.email && (
                  <FormControl.Error>
                    <Text size="sm" style={styles.errorText}>
                      {errors.email}
                    </Text>
                  </FormControl.Error>
                )}
              </FormControl>

              <FormControl isInvalid={!!errors.password}>
                <FormControl.Label>
                  <Text>Password</Text>
                </FormControl.Label>
                <Input size="lg" variant="outline">
                  <InputField
                    placeholder="Enter your password"
                    value={password}
                    onChangeText={setPassword}
                    secureTextEntry={!showPassword}
                    autoComplete="password"
                  />
                  <InputSlot pr="$3">
                    <Pressable onPress={() => setShowPassword(!showPassword)}>
                      <Icon
                        as={showPassword ? EyeIcon : EyeOffIcon}
                        size="lg"
                        color="$textLight500"
                      />
                    </Pressable>
                  </InputSlot>
                </Input>
                {errors.password && (
                  <FormControl.Error>
                    <Text size="sm" style={styles.errorText}>
                      {errors.password}
                    </Text>
                  </FormControl.Error>
                )}
              </FormControl>
            </VStack>

            {/* Login Button */}
            <VStack space="md">
              <Button
                size="lg"
                onPress={handleLogin}
                isDisabled={loginLoading || demoLoading}
                style={styles.loginButton}
              >
                {loginLoading ? <LoadingSpinner size="small" color="#FFFFFF" /> : <Text style={styles.buttonText}>Log In</Text>}
              </Button>

              {/* Demo Login Buttons */}
              <HStack space="md" style={styles.demoButtonContainer}>
                <Button
                  size="lg"
                  variant="outline"
                  onPress={() => handleTestUserLogin('a')}
                  isDisabled={loginLoading || demoLoading}
                  style={[styles.demoButton, { flex: 1 }]}
                >
                  {demoLoading ? (
                    <LoadingSpinner size="small" color="#00A8E8" />
                  ) : (
                    <Text style={styles.demoButtonText}>Demo - Alice</Text>
                  )}
                </Button>
                
                <Button
                  size="lg"
                  variant="outline"
                  onPress={() => handleTestUserLogin('bob')}
                  isDisabled={loginLoading || demoLoading}
                  style={[styles.demoButton, { flex: 1 }]}
                >
                  {demoLoading ? (
                    <LoadingSpinner size="small" color="#00A8E8" />
                  ) : (
                    <Text style={styles.demoButtonText}>Demo - Bob</Text>
                  )}
                </Button>
              </HStack>
            </VStack>

            {/* Divider */}
            <HStack space="md" style={styles.dividerContainer}>
              <Divider style={styles.divider} />
              <Text size="sm" style={styles.dividerText}>
                OR
              </Text>
              <Divider style={styles.divider} />
            </HStack>

            {/* Sign Up Link */}
            <VStack space="sm" style={styles.footer}>
              <Text size="md" style={styles.footerText}>
                Don't have an account?
              </Text>
              <TouchableOpacity
                onPress={() => navigation.navigate('SignupScreen')}
                disabled={loginLoading || demoLoading}
              >
                <Text size="md" style={styles.signupLink}>
                  Sign up for Studybara
                </Text>
              </TouchableOpacity>
            </VStack>
          </VStack>
        </Box>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  scrollContent: {
    flexGrow: 1,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingVertical: 48,
  },
  formContainer: {
    maxWidth: 400,
    width: '100%',
    alignSelf: 'center',
  },
  header: {
    alignItems: 'center',
    marginBottom: 10,
  },
  logo: {
    width: 200,
    height: 200,
    alignSelf: 'center',
    marginBottom: 4,
  },
  title: {
    color: '#003459', // Study theme primary color
    fontWeight: 'bold',
  },
  subtitleContainer: {
    alignItems: 'center',
  },
  subtitle: {
    color: '#666666',
    textAlign: 'center',
  },
  loginButton: {
    backgroundColor: '#007EA7', // Study theme secondary color
    borderRadius: 8,
    height: 52,
  },
  buttonText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 16,
  },
  demoButtonContainer: {
    alignItems: 'center',
  },
  demoButton: {
    backgroundColor: 'transparent',
    borderColor: '#00A8E8', // Study theme accent color
    borderWidth: 2,
    borderRadius: 8,
    height: 52,
  },
  demoButtonText: {
    color: '#00A8E8',
    fontWeight: '600',
    fontSize: 16,
  },
  errorText: {
    color: '#EF4444',
    marginTop: 4,
  },
  dividerContainer: {
    alignItems: 'center',
    marginVertical: 24,
  },
  divider: {
    flex: 1,
    height: 1,
    backgroundColor: '#E5E5E5',
  },
  dividerText: {
    color: '#666666',
    paddingHorizontal: 16,
  },
  footer: {
    alignItems: 'center',
  },
  footerText: {
    color: '#666666',
  },
  signupLink: {
    color: '#007EA7',
    fontWeight: '600',
  },
}); 