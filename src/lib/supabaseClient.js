/**
 * Supabase client for 3D Endless Runner MVP.
 * Uses env: VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY
 */

import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!url || !anonKey) {
  console.warn('Supabase env not set. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY for auth and leaderboard.');
}

export const supabase = url && anonKey
  ? createClient(url, anonKey)
  : null;

export function isSupabaseConfigured() {
  return !!supabase;
}
