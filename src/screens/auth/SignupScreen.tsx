/**
 * @file SignupScreen.tsx - User registration interface
 * @description Signup screen with email/password authentication and profile creation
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
} from '@gluestack-ui/themed';
import { supabase } from '../../services/supabase';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { SignupScreenProps } from '../../types/navigation';
import { useNavigation } from '@react-navigation/native';
import { RootNavigationProp } from '../../types/navigation';

/**
 * SignupScreen component for user registration
 * @param {SignupScreenProps} props - Navigation props
 * @returns {React.ReactElement} Signup screen component
 */
export const SignupScreen: React.FC<SignupScreenProps> = ({ navigation }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [username, setUsername] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<{
    email?: string;
    password?: string;
    confirmPassword?: string;
    username?: string;
  }>({});
  const toast = useToast();
  const rootNavigation = useNavigation<RootNavigationProp>();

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
   * Validates username format (alphanumeric and underscores only)
   * @param {string} username - Username to validate
   * @returns {boolean} True if valid username format
   */
  const validateUsername = (username: string): boolean => {
    const usernameRegex = /^[a-zA-Z0-9_]+$/;
    return usernameRegex.test(username);
  };

  /**
   * Validates form inputs before submission
   * @returns {boolean} True if form is valid
   */
  const validateForm = (): boolean => {
    console.log('Validating signup form...');
    const newErrors: typeof errors = {};

    // Email validation
    if (!email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!validateEmail(email)) {
      newErrors.email = 'Please enter a valid email';
    }

    // Password validation
    if (!password) {
      newErrors.password = 'Password is required';
    } else if (password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }

    // Confirm password validation
    if (!confirmPassword) {
      newErrors.confirmPassword = 'Please confirm your password';
    } else if (password !== confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    // Username validation
    if (!username.trim()) {
      newErrors.username = 'Username is required';
    } else if (username.length < 3) {
      newErrors.username = 'Username must be at least 3 characters';
    } else if (!validateUsername(username)) {
      newErrors.username = 'Username can only contain letters, numbers, and underscores';
    }

    setErrors(newErrors);
    const isValid = Object.keys(newErrors).length === 0;
    console.log('Form validation result:', isValid, newErrors);
    return isValid;
  };

  /**
   * Checks if username is already taken
   * @param {string} username - Username to check
   * @returns {Promise<boolean>} True if username is available
   */
  const checkUsernameAvailability = async (username: string): Promise<boolean> => {
    console.log('Checking username availability:', username);
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('id')
        .eq('username', username.toLowerCase())
        .single();

      if (error && error.code === 'PGRST116') {
        // No rows returned means username is available
        console.log('Username is available');
        return true;
      }

      if (data) {
        console.log('Username is already taken');
        return false;
      }

      return true;
    } catch (error) {
      console.error('Error checking username:', error);
      return true; // Proceed with signup, will fail if username exists
    }
  };

  /**
   * Handles user signup with email, password, and profile creation
   */
  const handleSignup = async () => {
    console.log('Signup attempt initiated');
    console.log('Email:', email);
    console.log('Username:', username);
    console.log('Display Name:', displayName || 'Not provided');

    if (!validateForm()) {
      console.log('Form validation failed');
      return;
    }

    setLoading(true);
    try {
      // Check username availability
      const isUsernameAvailable = await checkUsernameAvailability(username);
      if (!isUsernameAvailable) {
        setErrors({ username: 'Username is already taken' });
        toast.show({
          placement: 'top',
          render: ({ id }) => (
            <Toast nativeID={`toast-${id}`} variant="accent" action="error">
              <ToastTitle>Username is already taken</ToastTitle>
            </Toast>
          ),
        });
        setLoading(false);
        return;
      }

      // Step 1: Create auth user
      console.log('Creating auth user...');
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: {
            username: username.toLowerCase(),
            display_name: displayName.trim() || username,
          },
        },
      });

      if (authError) {
        console.error('Auth signup error:', authError);
        toast.show({
          placement: 'top',
          render: ({ id }) => (
            <Toast nativeID={`toast-${id}`} variant="accent" action="error">
              <ToastTitle>Signup failed: {authError.message}</ToastTitle>
            </Toast>
          ),
        });
        return;
      }

      if (authData.user) {
        console.log('Auth user created successfully, ID:', authData.user.id);
        console.log('Session status:', authData.session ? 'Active' : 'Not active');

        // Step 2: Create profile record using service role pattern
        console.log('Creating user profile...');
        
        let profileError = null;
        
        // If we have a session, use it
        if (authData.session) {
          const { error } = await supabase
            .from('profiles')
            .insert({
              id: authData.user.id,
              username: username.toLowerCase(),
              display_name: displayName.trim() || username,
              avatar_url: null,
            });
          profileError = error;
        } else {
          // No session, which might be the issue - try alternative approach
          console.warn('No session available, profile creation may fail due to RLS');
          const { error } = await supabase
            .from('profiles')
            .insert({
              id: authData.user.id,
              username: username.toLowerCase(),
              display_name: displayName.trim() || username,
              avatar_url: null,
            });
          profileError = error;
        }

        if (profileError) {
          console.error('Profile creation error:', profileError);
          
          // Try to clean up auth user if profile creation fails
          await supabase.auth.signOut();
          
          toast.show({
            placement: 'top',
            render: ({ id }) => (
              <Toast nativeID={`toast-${id}`} variant="accent" action="error">
                <ToastTitle>Failed to create profile. Please try again.</ToastTitle>
              </Toast>
            ),
          });
          return;
        }

        console.log('Profile created successfully');

        // Sign out immediately to prevent auto-login
        await supabase.auth.signOut();
        
        // Show success alert
        Alert.alert(
          'Account Created Successfully! 🎉',
          `Welcome to StudySnap, ${displayName || username}! Your account has been created. Please log in to continue.`,
          [
            {
              text: 'Go to Login',
              onPress: () => navigation.navigate('LoginScreen'),
            },
          ],
          { cancelable: false }
        );

        // Also show a toast for additional feedback
        toast.show({
          placement: 'top',
          render: ({ id }) => (
            <Toast nativeID={`toast-${id}`} variant="accent" action="success">
              <ToastTitle>Account created! Please log in.</ToastTitle>
            </Toast>
          ),
        });
      }
    } catch (error) {
      console.error('Unexpected error during signup:', error);
      Alert.alert('Error', 'An unexpected error occurred. Please try again.');
    } finally {
      setLoading(false);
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
          <VStack space="3xl" style={styles.formContainer}>
            {/* Logo and Title */}
            <VStack space="sm" style={styles.header}>
              <Heading size="2xl" style={styles.title}>
                Join StudySnap
              </Heading>
              <Text size="md" style={styles.subtitle}>
                Create your account to start studying smarter
              </Text>
            </VStack>

            {/* Signup Form */}
            <VStack space="lg">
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

              <FormControl isInvalid={!!errors.username}>
                <FormControl.Label>
                  <Text>Username</Text>
                </FormControl.Label>
                <Input size="lg" variant="outline">
                  <InputField
                    placeholder="Choose a unique username"
                    value={username}
                    onChangeText={setUsername}
                    autoCapitalize="none"
                    autoComplete="username"
                  />
                </Input>
                {errors.username && (
                  <FormControl.Error>
                    <Text size="sm" style={styles.errorText}>
                      {errors.username}
                    </Text>
                  </FormControl.Error>
                )}
              </FormControl>

              <FormControl>
                <FormControl.Label>
                  <Text>Display Name (Optional)</Text>
                </FormControl.Label>
                <Input size="lg" variant="outline">
                  <InputField
                    placeholder="How your name appears to others"
                    value={displayName}
                    onChangeText={setDisplayName}
                    autoComplete="name"
                  />
                </Input>
              </FormControl>

              <FormControl isInvalid={!!errors.password}>
                <FormControl.Label>
                  <Text>Password</Text>
                </FormControl.Label>
                <Input size="lg" variant="outline">
                  <InputField
                    placeholder="Choose a strong password"
                    value={password}
                    onChangeText={setPassword}
                    secureTextEntry
                    autoComplete="password-new"
                  />
                </Input>
                {errors.password && (
                  <FormControl.Error>
                    <Text size="sm" style={styles.errorText}>
                      {errors.password}
                    </Text>
                  </FormControl.Error>
                )}
              </FormControl>

              <FormControl isInvalid={!!errors.confirmPassword}>
                <FormControl.Label>
                  <Text>Confirm Password</Text>
                </FormControl.Label>
                <Input size="lg" variant="outline">
                  <InputField
                    placeholder="Re-enter your password"
                    value={confirmPassword}
                    onChangeText={setConfirmPassword}
                    secureTextEntry
                    autoComplete="password-new"
                  />
                </Input>
                {errors.confirmPassword && (
                  <FormControl.Error>
                    <Text size="sm" style={styles.errorText}>
                      {errors.confirmPassword}
                    </Text>
                  </FormControl.Error>
                )}
              </FormControl>
            </VStack>

            {/* Signup Button */}
            <Button
              size="lg"
              onPress={handleSignup}
              isDisabled={loading}
              style={styles.signupButton}
            >
              {loading ? <LoadingSpinner size="small" color="#FFFFFF" /> : <Text style={styles.buttonText}>Create Account</Text>}
            </Button>

            {/* Divider */}
            <HStack space="md" style={styles.dividerContainer}>
              <Divider style={styles.divider} />
              <Text size="sm" style={styles.dividerText}>
                OR
              </Text>
              <Divider style={styles.divider} />
            </HStack>

            {/* Login Link */}
            <VStack space="sm" style={styles.footer}>
              <Text size="md" style={styles.footerText}>
                Already have an account?
              </Text>
              <TouchableOpacity
                onPress={() => navigation.navigate('LoginScreen')}
                disabled={loading}
              >
                <Text size="md" style={styles.loginLink}>
                  Log in to StudySnap
                </Text>
              </TouchableOpacity>
            </VStack>
          </VStack>
        </Box>
      </ScrollView>
      {loading && <LoadingSpinner fullScreen />}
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
    marginBottom: 24,
  },
  title: {
    color: '#003459', // Study theme primary color
    fontWeight: 'bold',
  },
  subtitle: {
    color: '#666666',
    textAlign: 'center',
  },
  signupButton: {
    backgroundColor: '#007EA7', // Study theme secondary color
    borderRadius: 8,
    height: 52,
  },
  buttonText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 16,
  },
  errorText: {
    color: '#EF4444',
    marginTop: 4,
  },
  dividerContainer: {
    alignItems: 'center',
    marginVertical: 20,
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
  loginLink: {
    color: '#007EA7',
    fontWeight: '600',
  },
}); 