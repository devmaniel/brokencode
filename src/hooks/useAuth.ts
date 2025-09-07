import { useState, useEffect, createContext, useContext } from 'react';
import { User } from '../types';
import { supabase } from '../lib/supabase';

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<void>;
  signup: (username: string, email: string, password: string) => Promise<void>;
  logout: () => void;
  loading: boolean;
  error: string | null;
  clearError: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

// Local storage keys
const AUTH_USER_KEY = 'brokecode_auth_user';

export const useAuthState = () => {
  const [user, setUser] = useState<User | null>(() => {
    // Try to get user from localStorage on initial load
    const savedUser = localStorage.getItem(AUTH_USER_KEY);
    return savedUser ? JSON.parse(savedUser) : null;
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Save user to localStorage whenever it changes
  useEffect(() => {
    if (user) {
      localStorage.setItem(AUTH_USER_KEY, JSON.stringify(user));
    } else {
      localStorage.removeItem(AUTH_USER_KEY);
    }
  }, [user]);

  const clearError = () => {
    setError(null);
  };

  const validateEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const validatePassword = (password: string): string | null => {
    if (password.length < 8) {
      return 'Password must be at least 8 characters long';
    }
    if (!/(?=.*[a-z])/.test(password)) {
      return 'Password must contain at least one lowercase letter';
    }
    if (!/(?=.*[A-Z])/.test(password)) {
      return 'Password must contain at least one uppercase letter';
    }
    if (!/(?=.*\d)/.test(password)) {
      return 'Password must contain at least one number';
    }
    if (!/(?=.*[!@#$%^&*(),.?":{}|<>])/.test(password)) {
      return 'Password must contain at least one special character';
    }
    return null;
  };

  const validateUsername = (username: string): string | null => {
    if (username.length < 3) {
      return 'Username must be at least 3 characters long';
    }
    if (username.length > 20) {
      return 'Username must be less than 20 characters';
    }
    if (!/^[a-zA-Z0-9_]+$/.test(username)) {
      return 'Username can only contain letters, numbers, and underscores';
    }
    return null;
  };

  const login = async (email: string, password: string) => {
    setLoading(true);
    setError(null);

    try {
      // Validate input
      if (!email.trim()) {
        throw new Error('Email is required');
      }
      if (!password.trim()) {
        throw new Error('Password is required');
      }
      if (!validateEmail(email)) {
        throw new Error('Please enter a valid email address');
      }

      // Authenticate with Supabase
      const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password: password
      });

      if (authError) {
        console.error('Supabase auth error:', authError);
        
        // Handle specific Supabase auth errors
        if (authError.message.includes('Invalid login credentials')) {
          throw new Error('Invalid email or password. Please check your credentials and try again.');
        } else if (authError.message.includes('Email not confirmed')) {
          throw new Error('Please check your email and click the confirmation link before signing in.');
        } else if (authError.message.includes('Too many requests')) {
          throw new Error('Too many login attempts. Please wait a moment and try again.');
        } else {
          throw new Error('Login failed. Please check your credentials and try again.');
        }
      }

      if (!authData.user) {
        throw new Error('Login failed. Please try again.');
      }

      // Get user profile from database
      const { data: profileData, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', authData.user.id)
        .single();

      if (profileError) {
        console.error('Error fetching profile:', profileError);
        throw new Error('Failed to load user profile. Please try again.');
      }

      if (!profileData) {
        throw new Error('User profile not found. Please contact support.');
      }

      // Get user stats
      const { data: statsData } = await supabase
        .from('user_stats')
        .select('*')
        .eq('user_id', authData.user.id)
        .single();

      // Get user badges
      const { data: badgesData } = await supabase
        .from('user_badges')
        .select(`
          id,
          unlocked_at,
          badges:badge_id(
            id,
            name,
            description,
            icon,
            rarity,
            category
          )
        `)
        .eq('user_id', authData.user.id);

      // Format badges
      const badges = (badgesData || []).map((badge) => ({
        id: badge.badges.id,
        name: badge.badges.name,
        description: badge.badges.description,
        icon: badge.badges.icon,
        rarity: badge.badges.rarity as 'common' | 'rare' | 'epic' | 'legendary',
        unlockedAt: badge.unlocked_at,
        category: badge.badges.category as 'code-creator' | 'bounty-hunter' | 'community' | 'achievement'
      }));

      // Create user object
      const userObject: User = {
        id: profileData.id,
        username: profileData.username,
        email: profileData.email,
        avatar: profileData.avatar_url || undefined,
        level: profileData.level,
        xp: profileData.xp,
        balance: profileData.balance,
        totalEarned: profileData.total_earned,
        rank: profileData.rank,
        badges: badges,
        joinedAt: profileData.joined_at,
        stats: {
          codeSubmissions: statsData?.code_submissions || 0,
          bountiesHunted: statsData?.bounties_hunted || 0,
          successfulFixes: statsData?.successful_fixes || 0,
          totalVotes: statsData?.total_votes || 0,
          averageRating: statsData?.average_rating || 0,
          streakDays: statsData?.streak_days || 0
        }
      };

      setUser(userObject);
    } catch (err) {
      console.error('Login error:', err);
      setError(err instanceof Error ? err.message : 'Login failed. Please try again.');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const signup = async (username: string, email: string, password: string) => {
    setLoading(true);
    setError(null);

    try {
      // Validate input
      if (!username.trim()) {
        throw new Error('Username is required');
      }
      if (!email.trim()) {
        throw new Error('Email is required');
      }
      if (!password.trim()) {
        throw new Error('Password is required');
      }

      // Validate email format
      if (!validateEmail(email)) {
        throw new Error('Please enter a valid email address');
      }

      // Validate username
      const usernameError = validateUsername(username);
      if (usernameError) {
        throw new Error(usernameError);
      }

      // Validate password strength
      const passwordError = validatePassword(password);
      if (passwordError) {
        throw new Error(passwordError);
      }

      // Check if username is already taken
      const { data: existingUser, error: checkError } = await supabase
        .from('profiles')
        .select('username')
        .eq('username', username.trim())
        .maybeSingle();

      if (checkError) {
        console.error('Error checking username:', checkError);
        throw new Error('Failed to validate username. Please try again.');
      }

      if (existingUser) {
        throw new Error('This username is already taken. Please choose a different one.');
      }

      // Create auth user
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: email.trim(),
        password: password,
        options: {
          data: {
            username: username.trim()
          }
        }
      });

      if (authError) {
        console.error('Supabase signup error:', authError);
        
        if (authError.message.includes('User already registered')) {
          throw new Error('An account with this email already exists. Please try logging in instead.');
        } else if (authError.message.includes('Password should be at least')) {
          throw new Error('Password must be at least 6 characters long.');
        } else {
          throw new Error('Registration failed. Please try again.');
        }
      }

      if (!authData.user) {
        throw new Error('Registration failed. Please try again.');
      }

      // Create user profile
      const { error: profileError } = await supabase
        .from('profiles')
        .insert({
          id: authData.user.id,
          username: username.trim(),
          email: email.trim(),
          level: 1,
          xp: 0,
          balance: 100, // Welcome bonus
          total_earned: 0,
          rank: 'Code Newbie',
          joined_at: new Date().toISOString()
        });

      if (profileError) {
        console.error('Error creating profile:', profileError);
        throw new Error('Failed to create user profile. Please try again.');
      }

      // Create user stats
      const { error: statsError } = await supabase
        .from('user_stats')
        .insert({
          user_id: authData.user.id,
          code_submissions: 0,
          bounties_hunted: 0,
          successful_fixes: 0,
          total_votes: 0,
          average_rating: 0,
          streak_days: 0
        });

      if (statsError) {
        console.error('Error creating user stats:', statsError);
        // Don't throw error here as profile is already created
      }

      // Create user object
      const newUser: User = {
        id: authData.user.id,
        username: username.trim(),
        email: email.trim(),
        level: 1,
        xp: 0,
        balance: 100,
        totalEarned: 0,
        rank: 'Code Newbie',
        badges: [],
        joinedAt: new Date().toISOString(),
        stats: {
          codeSubmissions: 0,
          bountiesHunted: 0,
          successfulFixes: 0,
          totalVotes: 0,
          averageRating: 0,
          streakDays: 0
        }
      };

      setUser(newUser);
    } catch (err) {
      console.error('Signup error:', err);
      setError(err instanceof Error ? err.message : 'Registration failed. Please try again.');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    try {
      // Sign out from Supabase
      const { error } = await supabase.auth.signOut();
      if (error) {
        console.error('Error signing out:', error);
      }
    } catch (err) {
      console.error('Logout error:', err);
    } finally {
      // Always clear local state regardless of Supabase errors
      setUser(null);
      setError(null);
      localStorage.removeItem(AUTH_USER_KEY);
    }
  };

  return { user, login, signup, logout, loading, error, clearError };
};