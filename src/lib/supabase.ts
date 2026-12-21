import { createClient } from '@supabase/supabase-js';
import AsyncStorage from '@react-native-async-storage/async-storage';

const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const key = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

export const supabaseReady = Boolean(url && key && !url.includes('YOUR_PROJECT_REF') && !key.includes('YOUR_'));
export const supabase = supabaseReady
  ? createClient(url!, key!, {
      auth: { storage: AsyncStorage, autoRefreshToken: true, persistSession: true, detectSessionInUrl: false }
    })
  : null;

export function requireSupabase() {
  if (!supabase) throw new Error('Connect Supabase first: fill in your .env values.');
  return supabase;
}
