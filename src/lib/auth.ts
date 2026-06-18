import { supabase } from './supabase';
import { useAuthStore } from './stores/authStore';
import { useProductStore } from './stores/productStore';
import { useSettingsStore } from './stores/settingsStore';

export async function signInWithEmail(email: string, password: string) {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw error;
  return data;
}

export async function signUpWithEmail(email: string, password: string) {
  const { data, error } = await supabase.auth.signUp({ email, password });
  if (error) throw error;
  return data;
}

export async function signInWithGoogle() {
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo: window.location.origin },
  });
  if (error) throw error;
  return data;
}

export async function signOut() {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}

export async function getCurrentUser() {
  const { data: { user } } = await supabase.auth.getUser();
  return user;
}

export async function migrateGuestSession(userId: string): Promise<void> {
  const { guestProducts } = useProductStore.getState();
  if (guestProducts.length > 0) {
    await useProductStore.getState().migrateGuestProducts(userId);
  }
  await useSettingsStore.getState().saveToSupabase(userId);
  useAuthStore.getState().clearGuestMode();
}
