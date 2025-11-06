import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

type UserType = 'host' | 'guest';
type RelationshipType = 'romantic' | 'friendships';

interface User {
  id: string;
  name: string;
  email: string;
  userType: UserType;
  profileImages?: string[];
  description?: string;
  interests?: string[];
  relationshipType?: RelationshipType;
  profileComplete?: boolean;
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  signIn: (user: User) => Promise<void>;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  signUp: (user: User) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

const AUTH_STORAGE_KEY = '@event_connect_auth';
const USERS_STORAGE_KEY = '@event_connect_users'; // Store all users by email

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Load auth state from storage on mount
  useEffect(() => {
    loadAuthState();
  }, []);

  const loadAuthState = async () => {
    try {
      const authData = await AsyncStorage.getItem(AUTH_STORAGE_KEY);
      if (authData) {
        const parsedUser = JSON.parse(authData);
        setUser(parsedUser);
      }
    } catch (error) {
      console.error('Error loading auth state:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const signIn = async (userData: User) => {
    try {
      await AsyncStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(userData));
      setUser(userData);
    } catch (error) {
      console.error('Error signing in:', error);
      throw error;
    }
  };

  const signInWithEmail = async (email: string, password: string) => {
    try {
      // Get all users from storage
      const usersData = await AsyncStorage.getItem(USERS_STORAGE_KEY);
      if (!usersData) {
        throw new Error('No account found with this email.');
      }

      const users: Record<string, { user: User; password: string }> = JSON.parse(usersData);
      const userRecord = users[email.toLowerCase()];

      if (!userRecord) {
        throw new Error('No account found with this email.');
      }

      // In a real app, you would hash and compare passwords
      // For now, we'll do a simple comparison
      if (userRecord.password !== password) {
        throw new Error('Invalid password.');
      }

      // Sign in the user
      await AsyncStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(userRecord.user));
      setUser(userRecord.user);
    } catch (error: any) {
      console.error('Error signing in with email:', error);
      throw error;
    }
  };

  const signUp = async (userData: User & { password?: string }) => {
    try {
      // Get existing users
      const usersData = await AsyncStorage.getItem(USERS_STORAGE_KEY);
      const users: Record<string, { user: User; password: string }> = usersData
        ? JSON.parse(usersData)
        : {};

      // Store password separately (in a real app, you would hash it)
      const password = userData.password || '';
      const { password: _, ...userWithoutPassword } = userData;

      // Check if user already exists
      if (users[userData.email.toLowerCase()]) {
        // User exists - update their profile data but keep the password
        users[userData.email.toLowerCase()] = {
          user: userWithoutPassword as User,
          password: users[userData.email.toLowerCase()].password, // Keep existing password
        };
      } else {
        // New user - create account
        if (!password) {
          throw new Error('Password is required for new accounts.');
        }
        users[userData.email.toLowerCase()] = {
          user: userWithoutPassword as User,
          password,
        };
      }

      // Save user to users storage
      await AsyncStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));

      // Sign in the user
      await AsyncStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(userWithoutPassword));
      setUser(userWithoutPassword as User);
    } catch (error) {
      console.error('Error signing up:', error);
      throw error;
    }
  };

  const signOut = async () => {
    try {
      await AsyncStorage.removeItem(AUTH_STORAGE_KEY);
      setUser(null);
    } catch (error) {
      console.error('Error signing out:', error);
      throw error;
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isLoading,
        signIn,
        signInWithEmail,
        signOut,
        signUp,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

