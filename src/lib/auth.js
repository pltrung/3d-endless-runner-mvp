/**
 * Supabase Auth helpers: session, magic link, Google, sign out, display name.
 */

import { supabase, isSupabaseConfigured } from './supabaseClient.js';

export async function getSession() {
  if (!isSupabaseConfigured()) return null;
  const { data: { session } } = await supabase.auth.getSession();
  return session;
}

export async function getUser() {
  if (!isSupabaseConfigured()) return null;
  const { data: { user } } = await supabase.auth.getUser();
  return user;
}

export async function getDisplayName() {
  const user = await getUser();
  if (!user) return null;
  const { data: profile } = await supabase
    .from('profiles')
    .select('username')
    .eq('id', user.id)
    .single();
  if (profile?.username) return profile.username;
  if (user.user_metadata?.full_name) return user.user_metadata.full_name;
  if (user.email) return user.email.split('@')[0];
  return user.id?.slice(0, 8) ?? 'Player';
}

export async function signInWithMagicLink(email) {
  if (!isSupabaseConfigured()) return { error: new Error('Supabase not configured') };
  return supabase.auth.signInWithOtp({ email, options: { emailRedirectTo: window.location.origin } });
}

export async function signInWithGoogle() {
  if (!isSupabaseConfigured()) return { error: new Error('Supabase not configured') };
  return supabase.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: window.location.origin } });
}

export async function signOut() {
  if (!isSupabaseConfigured()) return;
  await supabase.auth.signOut();
}

export function onAuthStateChange(callback) {
  if (!isSupabaseConfigured()) return () => {};
  const { data: { subscription } } = supabase.auth.onAuthStateChange(callback);
  return () => subscription.unsubscribe();
}
