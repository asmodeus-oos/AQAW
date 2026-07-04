// ============================================
// AQA Supabase Client Configuration
// ============================================
// Centralized Supabase client with proper configuration
// ============================================

import { createClientComponentClient } from '@supabase/auth-helpers-nextjs';
import type { Database } from './database.types';

// Create a singleton client instance
let supabaseClient: ReturnType<typeof createClientComponentClient> | null = null;

export const createClient = () => {
  if (!supabaseClient) {
    supabaseClient = createClientComponentClient<Database>();
  }
  return supabaseClient;
};

// Export types for use throughout the app
export type { Database };

// Export helper functions
export const supabase = createClient();

// Realtime channel manager
export const createRealtimeChannel = (channelName: string) => {
  const supabase = createClient();
  return supabase.channel(channelName);
};

// Query helper with retry logic
export const safeQuery = async <T>(
  queryBuilder: () => Promise<{ data: T | null; error: Error | null }>,
  maxRetries: number = 2
): Promise<{ data: T | null; error: Error | null }> => {
  let lastError: Error | null = null;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    const { data, error } = await queryBuilder();

    if (!error) {
      return { data, error: null };
    }

    lastError = error;

    // Don't retry on client errors (4xx)
    if (error.message.includes('400') || error.message.includes('401') || error.message.includes('403') || error.message.includes('404')) {
      break;
    }

    // Wait before retry (exponential backoff)
    if (attempt < maxRetries) {
      await new Promise(resolve => setTimeout(resolve, 200 * (attempt + 1)));
    }
  }

  return { data: null, error: lastError };
};

// Session management helpers
export const getCurrentSession = async () => {
  const supabase = createClient();
  const { data, error } = await supabase.auth.getSession();
  return { session: data[1], error };
};

export const getCurrentUser = async () => {
  const supabase = createClient();
  const { data, error } = await supabase.auth.getUser();
  return { user: data.user, error };
};

// Auth state listener
export const onAuthStateChange = (callback: (event: string, session: any) => void) => {
  const supabase = createClient();
  return supabase.auth.onAuthStateChange(callback);
};

// User profile helpers
export const getProfile = async (userId: string) => {
  const supabase = createClient();
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .single();

  return { profile: data, error };
};

export const getCurrentProfile = async () => {
  const supabase = createClient();
  const { user, error: authError } = await supabase.auth.getUser();

  if (authError || !user) {
    return { profile: null, error: authError || new Error('Not authenticated') };
  }

  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single();

  return { profile: data, error };
};

// Update user profile
export const updateProfile = async (data: Partial<Database['public']['Tables']['profiles']['Row']>) => {
  const supabase = createClient();
  const { user, error: authError } = await supabase.auth.getUser();

  if (authError || !user) {
    return { profile: null, error: authError || new Error('Not authenticated') };
  }

  const { data: profile, error } = await supabase
    .from('profiles')
    .update(data)
    .eq('id', user.id)
    .select()
    .single();

  return { profile, error };
};

// Update user settings
export const updateUserSettings = async (settings: Record<string, unknown>) => {
  const supabase = createClient();
  const { user, error: authError } = await supabase.auth.getUser();

  if (authError || !user) {
    return { error: authError || new Error('Not authenticated') };
  }

  const { data, error } = await supabase
    .from('user_settings')
    .upsert({ user_id: user.id, settings }, { onConflict: 'user_id' })
    .select()
    .single();

  return { settings: data?.settings, error };
};

// Get user settings
export const getUserSettings = async () => {
  const supabase = createClient();
  const { user, error: authError } = await supabase.auth.getUser();

  if (authError || !user) {
    return { settings: null, error: authError || new Error('Not authenticated') };
  }

  const { data, error } = await supabase
    .from('user_settings')
    .select('settings')
    .eq('user_id', user.id)
    .single();

  return { settings: data?.settings, error };
};

// Analytics helpers
export const getAnalytics = async () => {
  const supabase = createClient();
  const { user, error: authError } = await supabase.auth.getUser();

  if (authError || !user) {
    return { analytics: null, error: authError || new Error('Not authenticated') };
  }

  const { data, error } = await supabase
    .from('analytics')
    .select('*')
    .eq('user_id', user.id)
    .single();

  return { analytics: data, error };
};

export const incrementAnalytics = async (
  field: 'profile_views' | 'questions_received' | 'answers_posted',
  increment: number = 1
) => {
  const supabase = createClient();
  const { user, error: authError } = await supabase.auth.getUser();

  if (authError || !user) {
    return { error: authError || new Error('Not authenticated') };
  }

  const { error } = await supabase.rpc('increment_analytics', {
    p_user_id: user.id,
    p_field: field,
    p_amount: increment,
  });

  return { error };
};

// Update category breakdown
export const updateCategoryBreakdown = async (category: string) => {
  const supabase = createClient();
  const { user, error: authError } = await supabase.auth.getUser();

  if (authError || !user) {
    return { error: authError || new Error('Not authenticated') };
  }

  // Get current breakdown
  const { data } = await supabase
    .from('analytics')
    .select('category_breakdown')
    .eq('user_id', user.id)
    .single();

  const currentBreakdown = data?.category_breakdown || {};

  // Increment category count
  const newBreakdown = {
    ...currentBreakdown,
    [category]: (currentBreakdown[category] || 0) + 1,
  };

  const { error } = await supabase
    .from('analytics')
    .update({ category_breakdown: newBreakdown })
    .eq('user_id', user.id);

  return { error };
};

// Search questions
export const searchQuestions = async (query: string) => {
  const supabase = createClient();
  const { user, error: authError } = await supabase.auth.getUser();

  if (authError || !user) {
    return { questions: [], error: authError || new Error('Not authenticated') };
  }

  const { data, error } = await supabase
    .from('questions')
    .select('*')
    .or(`message.ilike.%${query}%,receiver_id.eq.${user.id}`)
    .limit(50);

  return { questions: data || [], error };
};

// Search profiles
export const searchProfiles = async (query: string, limit: number = 10) => {
  const supabase = createClient();

  const { data, error } = await supabase
    .from('profiles')
    .select('id, username, display_name, avatar_url')
    .or(`username.ilike.%${query}%,display_name.ilike.%${query}%`)
    .limit(limit);

  return { profiles: data || [], error };
};
