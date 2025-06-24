import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View, SafeAreaView, Platform, Image, TouchableOpacity, ScrollView, Alert } from 'react-native';
import React, { useState } from 'react';
import { Ionicons, MaterialCommunityIcons, FontAwesome } from '@expo/vector-icons';

// Login Screen Component
const LoginScreen = ({ onLogin }: { onLogin: () => void }) => {
  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.loginScrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.loginContent}>
          {/* Logo Section */}
          <View style={styles.loginLogoSection}>
            <Image 
              source={require('./assets/gauntlet-logo.png')} 
              style={styles.loginLogo}
              resizeMode="contain"
            />
            <Text style={styles.loginTitle}>Gauntlet Two Connect</Text>
            <Text style={styles.loginSubtitle}>Connect, collaborate, conquer together</Text>
          </View>

          {/* Buttons */}
          <View style={styles.loginButtonContainer}>
            <TouchableOpacity style={styles.testUserButton} onPress={onLogin}>
              <Ionicons name="person-circle-outline" size={24} color="#ffffff" />
              <Text style={styles.testUserText}>Test User Login</Text>
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.signUpButton}>
              <Text style={styles.signUpText}>Sign Up</Text>
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.logInButton}>
              <Text style={styles.logInText}>Log In</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
      <StatusBar style="dark" />
    </SafeAreaView>
  );
};

// Main App Screen Component
const MainScreen = ({ onLogout }: { onLogout: () => void }) => {
  const handleLogout = () => {
    Alert.alert(
      'Log Out',
      'Are you sure you want to log out?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Log Out',
          onPress: onLogout,
          style: 'destructive',
        },
      ],
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.mainContainer}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity style={styles.headerButton}>
            <Ionicons name="person-circle-outline" size={28} color="#fdfffc" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Gauntlet Connect</Text>
          <TouchableOpacity style={styles.headerButton} onPress={handleLogout}>
            <Ionicons name="log-out-outline" size={24} color="#fdfffc" />
          </TouchableOpacity>
        </View>

        {/* Main Content */}
        <ScrollView style={styles.mainScrollView} showsVerticalScrollIndicator={false}>
          {/* Camera Section */}
          <View style={styles.cameraSection}>
            <TouchableOpacity style={styles.cameraButton}>
              <View style={styles.cameraInner}>
                <Ionicons name="camera" size={48} color="#fdfffc" />
              </View>
              <View style={styles.recordDot} />
            </TouchableOpacity>
            <Text style={styles.cameraText}>Tap to record</Text>
          </View>

          {/* Feature Grid */}
          <View style={styles.featureGrid}>
            <TouchableOpacity style={styles.featureCard}>
              <View style={[styles.featureIconContainer, { backgroundColor: '#2ec4b6' }]}>
                <Ionicons name="chatbubble" size={24} color="#ffffff" />
              </View>
              <Text style={styles.featureTitle}>Messages</Text>
              <Text style={styles.featureDescription}>Team discussions</Text>
              <View style={styles.notificationBadge}>
                <Text style={styles.notificationText}>3</Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity style={styles.featureCard}>
              <View style={[styles.featureIconContainer, { backgroundColor: '#011627' }]}>
                <Ionicons name="people" size={24} color="#ffffff" />
              </View>
              <Text style={styles.featureTitle}>Members</Text>
              <Text style={styles.featureDescription}>Cohort directory</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.featureCard}>
              <View style={[styles.featureIconContainer, { backgroundColor: '#e71d36' }]}>
                <MaterialCommunityIcons name="calendar-check" size={24} color="#ffffff" />
              </View>
              <Text style={styles.featureTitle}>Events</Text>
              <Text style={styles.featureDescription}>Schedule & meetups</Text>
              <View style={styles.notificationBadge}>
                <Text style={styles.notificationText}>1</Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity style={styles.featureCard}>
              <View style={[styles.featureIconContainer, { backgroundColor: '#011627' }]}>
                <Ionicons name="folder-open" size={24} color="#ffffff" />
              </View>
              <Text style={styles.featureTitle}>Resources</Text>
              <Text style={styles.featureDescription}>Shared materials</Text>
            </TouchableOpacity>
          </View>

          {/* Quick Actions */}
          <View style={styles.quickActions}>
            <Text style={styles.sectionTitle}>Quick Actions</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.actionsScroll}>
              <TouchableOpacity style={[styles.actionButton, { backgroundColor: '#2ec4b6' }]}>
                <FontAwesome name="video-camera" size={20} color="#ffffff" />
                <Text style={styles.actionText}>Go Live</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.actionButton, { backgroundColor: '#e71d36' }]}>
                <Ionicons name="flash" size={20} color="#ffffff" />
                <Text style={styles.actionText}>Stories</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.actionButton, { backgroundColor: '#011627' }]}>
                <MaterialCommunityIcons name="poll" size={20} color="#ffffff" />
                <Text style={styles.actionText}>Polls</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </ScrollView>

        {/* Bottom Navigation */}
        <View style={styles.bottomNav}>
          <TouchableOpacity style={styles.navItem}>
            <Ionicons name="home" size={24} color="#011627" />
            <Text style={styles.navText}>Home</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.navItem}>
            <Ionicons name="search" size={24} color="#5a6c7d" />
            <Text style={[styles.navText, { color: '#5a6c7d' }]}>Discover</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.navItem, styles.navCenter]}>
            <View style={styles.navCameraButton}>
              <Ionicons name="add" size={28} color="#ffffff" />
            </View>
          </TouchableOpacity>
          <TouchableOpacity style={styles.navItem}>
            <Ionicons name="notifications-outline" size={24} color="#5a6c7d" />
            <Text style={[styles.navText, { color: '#5a6c7d' }]}>Activity</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.navItem}>
            <Ionicons name="person-outline" size={24} color="#5a6c7d" />
            <Text style={[styles.navText, { color: '#5a6c7d' }]}>Profile</Text>
          </TouchableOpacity>
        </View>
      </View>
      <StatusBar style="light" />
    </SafeAreaView>
  );
};

// Main App Component
const App: React.FC = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  return isLoggedIn ? (
    <MainScreen onLogout={() => setIsLoggedIn(false)} />
  ) : (
    <LoginScreen onLogin={() => setIsLoggedIn(true)} />
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fdfffc',
  },
  scrollView: {
    flex: 1,
  },
  
  // Login Screen Styles
  loginScrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingVertical: 40,
  },
  loginContent: {
    flex: 1,
    paddingHorizontal: 20,
    justifyContent: 'center',
  },
  loginLogoSection: {
    alignItems: 'center',
    marginBottom: 60,
  },
  loginLogo: {
    width: 120,
    height: 120,
    marginBottom: 24,
  },
  loginTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#011627',
    textAlign: 'center',
    marginBottom: 8,
    ...Platform.select({
      ios: {
        fontFamily: 'System',
        fontWeight: '800',
      },
    }),
  },
  loginSubtitle: {
    fontSize: 16,
    color: '#5a6c7d',
    textAlign: 'center',
  },
  loginButtonContainer: {
    width: '100%',
  },
  testUserButton: {
    backgroundColor: '#011627',
    paddingVertical: 16,
    borderRadius: 30,
    alignItems: 'center',
    marginBottom: 16,
    flexDirection: 'row',
    justifyContent: 'center',
  },
  testUserText: {
    fontSize: 17,
    fontWeight: '600',
    color: '#ffffff',
    marginLeft: 8,
  },
  
  // Main Screen Styles
  mainContainer: {
    flex: 1,
  },
  header: {
    backgroundColor: '#011627',
    paddingVertical: 12,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerButton: {
    padding: 4,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#fdfffc',
    ...Platform.select({
      ios: {
        fontFamily: 'System',
      },
    }),
  },
  mainScrollView: {
    flex: 1,
    backgroundColor: '#fdfffc',
  },
  cameraSection: {
    alignItems: 'center',
    paddingVertical: 30,
    backgroundColor: '#f8f8f8',
  },
  cameraButton: {
    position: 'relative',
    marginBottom: 12,
  },
  cameraInner: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#011627',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 8,
  },
  recordDot: {
    position: 'absolute',
    bottom: 0,
    right: 10,
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#e71d36',
    borderWidth: 3,
    borderColor: '#fdfffc',
  },
  cameraText: {
    fontSize: 18,
    color: '#011627',
    fontWeight: '500',
  },
  featureGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 20,
  },
  featureCard: {
    width: '48%',
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 3,
    position: 'relative',
  },
  featureIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  featureTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#011627',
    marginBottom: 4,
  },
  featureDescription: {
    fontSize: 13,
    color: '#5a6c7d',
  },
  notificationBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: '#e71d36',
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
  },
  notificationText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '600',
  },
  quickActions: {
    paddingHorizontal: 16,
    marginTop: 8,
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#011627',
    marginBottom: 12,
  },
  actionsScroll: {
    flexDirection: 'row',
  },
  actionButton: {
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 20,
    marginRight: 12,
    flexDirection: 'row',
    alignItems: 'center',
  },
  actionText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '500',
    marginLeft: 8,
  },
  bottomNav: {
    backgroundColor: '#ffffff',
    flexDirection: 'row',
    paddingTop: 8,
    paddingBottom: Platform.OS === 'ios' ? 20 : 12,
    borderTopWidth: 1,
    borderTopColor: '#e8e8e8',
  },
  navItem: {
    flex: 1,
    alignItems: 'center',
    paddingTop: 8,
  },
  navCenter: {
    justifyContent: 'flex-start',
  },
  navCameraButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#2ec4b6',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: -20,
    shadowColor: '#2ec4b6',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  navText: {
    fontSize: 11,
    color: '#011627',
    marginTop: 4,
  },
  signUpButton: {
    backgroundColor: '#2ec4b6',
    paddingVertical: 16,
    borderRadius: 30,
    alignItems: 'center',
    marginBottom: 12,
  },
  signUpText: {
    fontSize: 17,
    fontWeight: '600',
    color: '#ffffff',
  },
  logInButton: {
    backgroundColor: 'transparent',
    borderWidth: 2,
    borderColor: '#e71d36',
    paddingVertical: 16,
    borderRadius: 30,
    alignItems: 'center',
  },
  logInText: {
    fontSize: 17,
    fontWeight: '600',
    color: '#e71d36',
  },
});

export default App;
